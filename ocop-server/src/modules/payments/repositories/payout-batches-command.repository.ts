import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  EscrowStatus,
  PayoutBatchStatus,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type { CancelPayoutBatchDto } from '../dto/cancel-payout-batch.dto.js';
import type { GeneratePayoutBatchesDto } from '../dto/generate-payout-batches.dto.js';
import type { MarkPayoutBatchPaidDto } from '../dto/mark-payout-batch-paid.dto.js';
import { PayoutBatch } from '../entities/payout-batch.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type {
  DemoFastForwardEscrowResponse,
  GeneratePayoutBatchesResponse,
  PayoutBatchResponse,
  SkippedPayoutCoopItem,
} from '../interfaces/payout-batch.interface.js';
import { mapPayoutBatchToResponse } from '../mappers/payout-batch.mapper.js';
import { releaseEscrowInsideTx } from '../utils/escrow-ledger.helper.js';

/**
 * Repository chuyên trách truy vấn GHI cho Weekly Batch Payout (`payout_batches`)
 * và công cụ Demo tua nhanh Escrow 48h.
 */
@Injectable()
export class PayoutBatchesCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Admin chốt kỳ chi trả tuần (`POST /api/v1/admin/payout-batches/generate`):
   * - Khóa các HTX đủ điều kiện theo `id ASC` chống deadlock.
   * - Trừ `wallet_balance -> 0` vào `payout_batches` (`PENDING_TRANSFER`), chụp `bank_snapshot`, ghi `PAYOUT_HOLD`.
   * - Bỏ qua HTX thiếu STK ngân hàng pháp nhân hoặc đang có lệnh `PENDING_TRANSFER` chưa tất toán.
   */
  async generateWeeklyPayoutBatchesWithLock(
    adminId: string,
    dto: GeneratePayoutBatchesDto,
  ): Promise<GeneratePayoutBatchesResponse> {
    const now = new Date();
    const periodEnd = dto.periodEnd?.trim() || getTodayVnDateString(now);
    const periodStart =
      dto.periodStart?.trim() ||
      getTodayVnDateString(new Date(now.getTime() - 6 * 86_400_000));

    const startTime = new Date(`${periodStart}T00:00:00+07:00`).getTime();
    const endTime = new Date(`${periodEnd}T00:00:00+07:00`).getTime();
    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      periodStart > periodEnd
    ) {
      throw new BadRequestException({
        code: 'INVALID_PAYOUT_PERIOD',
        message: 'Kỳ đối soát không hợp lệ (periodStart phải <= periodEnd)',
      });
    }

    const filterCoopIds =
      dto.coopIds && dto.coopIds.length > 0
        ? Array.from(new Set(dto.coopIds))
        : null;
    const trimmedNote = dto.note?.trim() || null;

    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa các HTX có số dư khả dụng > 0 theo `coop.id ASC` chống deadlock
      const coopQb = manager
        .createQueryBuilder(Cooperative, 'coop')
        .where('coop.walletBalance > 0')
        .orderBy('coop.id', 'ASC')
        .setLock('pessimistic_write');

      if (filterCoopIds) {
        coopQb.andWhere('coop.id IN (:...coopIds)', { coopIds: filterCoopIds });
      }

      const candidateCoops = await coopQb.getMany();
      if (candidateCoops.length === 0) {
        return {
          periodStart,
          periodEnd,
          createdCount: 0,
          totalPayoutAmount: 0,
          createdBatches: [],
          skipped: [],
        };
      }

      // Bước 2: Kiểm tra danh sách HTX nào đang có lệnh chi trả `PENDING_TRANSFER` chưa hoàn tất
      const candidateIds = candidateCoops.map((c) => c.id);
      const openBatches = await manager
        .createQueryBuilder(PayoutBatch, 'batch')
        .select(['batch.id', 'batch.coopId'])
        .where('batch.coopId IN (:...coopIds)', { coopIds: candidateIds })
        .andWhere('batch.status = :pending', {
          pending: PayoutBatchStatus.PENDING_TRANSFER,
        })
        .getMany();
      const openCoopIds = new Set(openBatches.map((b) => b.coopId));

      // Bước 2.5: Truy vấn danh sách SplitLedger đã giải ngân trong kỳ để lưu dấu vết kiểm toán (kể cả khi bị cancel)
      const periodStartAt = new Date(`${periodStart}T00:00:00+07:00`);
      const periodEndAt = new Date(`${periodEnd}T23:59:59.999+07:00`);
      const releasedLedgers = await manager
        .createQueryBuilder(SplitLedger, 'led')
        .select(['led.id', 'led.coopId', 'led.subOrderId'])
        .where('led.coopId IN (:...coopIds)', { coopIds: candidateIds })
        .andWhere('led.releasedAmount > 0')
        .andWhere('led.releasedAt IS NOT NULL')
        .andWhere('led.releasedAt >= :startAt AND led.releasedAt <= :endAt', {
          startAt: periodStartAt,
          endAt: periodEndAt,
        })
        .orderBy('led.id', 'ASC')
        .getMany();

      const ledgersByCoopId = new Map<
        string,
        Array<{ id: string; subOrderId: string }>
      >();
      for (const led of releasedLedgers) {
        const arr = ledgersByCoopId.get(led.coopId) ?? [];
        arr.push({ id: led.id, subOrderId: led.subOrderId });
        ledgersByCoopId.set(led.coopId, arr);
      }

      const createdBatches: PayoutBatchResponse[] = [];
      const skipped: SkippedPayoutCoopItem[] = [];
      let totalPayoutAmount = 0;

      // Bước 3: Lập bảng kê SOA, trừ ví khả dụng về 0 và ghi nhận PAYOUT_HOLD cho từng HTX hợp lệ
      for (const coop of candidateCoops) {
        if (openCoopIds.has(coop.id)) {
          skipped.push({
            coopId: coop.id,
            cooperativeName: coop.cooperativeName,
            reason: 'PENDING_BATCH_EXISTS',
          });
          continue;
        }

        const bankName = coop.bankName?.trim();
        const bankAccountNumber = coop.bankAccountNumber?.trim();
        const bankAccountHolder = coop.bankAccountHolder?.trim();

        if (!bankName || !bankAccountNumber || !bankAccountHolder) {
          skipped.push({
            coopId: coop.id,
            cooperativeName: coop.cooperativeName,
            reason: 'MISSING_BANK_ACCOUNT',
          });
          continue;
        }

        const payoutAmount = Math.round(Number(coop.walletBalance));
        if (payoutAmount <= 0) {
          continue;
        }

        const coopLedgers = ledgersByCoopId.get(coop.id) ?? [];
        const statementCode = `SOA-${periodEnd.replaceAll('-', '')}-${coop.id
          .replaceAll('-', '')
          .slice(0, 6)
          .toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;

        coop.walletBalance = 0;
        await manager.save(Cooperative, coop);

        const savedBatch = await manager.save(
          PayoutBatch,
          manager.create(PayoutBatch, {
            coopId: coop.id,
            statementCode,
            periodStart,
            periodEnd,
            totalAmount: payoutAmount,
            bankSnapshot: {
              bankName,
              bankAccountNumber,
              bankAccountHolder,
              bankBranch: coop.bankBranch?.trim() || null,
              includedLedgerIds: coopLedgers.map((l) => l.id),
              includedSubOrderIds: coopLedgers.map((l) => l.subOrderId),
            },
            status: PayoutBatchStatus.PENDING_TRANSFER,
            note: trimmedNote,
            createdBy: adminId,
          }),
        );

        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            coopId: coop.id,
            subOrderId: null,
            payoutBatchId: savedBatch.id,
            bucket: WalletBucket.AVAILABLE,
            entryType: WalletTransactionType.PAYOUT_HOLD,
            amount: -payoutAmount,
            balanceAfter: 0,
            note: `Tạm giữ số dư khả dụng lập bảng kê chi trả tuần ${statementCode} (${periodStart}..${periodEnd})`,
          }),
        );

        savedBatch.cooperative = coop;
        createdBatches.push(mapPayoutBatchToResponse(savedBatch));
        totalPayoutAmount += payoutAmount;
      }

      return {
        periodStart,
        periodEnd,
        createdCount: createdBatches.length,
        totalPayoutAmount,
        createdBatches,
        skipped,
      };
    });
  }

  /**
   * Admin xác nhận đã chuyển khoản ngân hàng lệnh Payout tuần (`PENDING_TRANSFER -> PAID`).
   */
  async markPayoutBatchPaidWithLock(
    adminId: string,
    batchId: string,
    dto: MarkPayoutBatchPaidDto,
  ): Promise<PayoutBatchResponse> {
    const trimmedRef = dto.bankRef.trim();
    if (!trimmedRef) {
      throw new BadRequestException({
        code: 'INVALID_BANK_REF',
        message: 'Mã ủy nhiệm chi (bankRef) không được để trống',
      });
    }

    return this.dataSource.transaction(async (manager) => {
      const batch = await manager.findOne(PayoutBatch, {
        where: { id: batchId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!batch) {
        throw new NotFoundException({
          code: 'PAYOUT_BATCH_NOT_FOUND',
          message: 'Không tìm thấy bảng kê chi trả tuần (SOA)',
        });
      }

      if (batch.status !== PayoutBatchStatus.PENDING_TRANSFER) {
        throw new ConflictException({
          code: 'PAYOUT_BATCH_INVALID_STATUS',
          message: `Bảng kê đang ở trạng thái ${batch.status}, chỉ có thể xác nhận đã chuyển khi đang PENDING_TRANSFER`,
        });
      }

      batch.status = PayoutBatchStatus.PAID;
      batch.bankRef = trimmedRef;
      if (dto.note !== undefined) {
        batch.note = dto.note.trim() || null;
      }
      batch.paidBy = adminId;
      batch.paidAt = new Date();
      await manager.save(PayoutBatch, batch);

      const reloaded = await manager.findOne(PayoutBatch, {
        where: { id: batch.id },
        relations: { cooperative: true },
      });
      return mapPayoutBatchToResponse(reloaded ?? batch);
    });
  }

  /**
   * Admin hủy lệnh Payout tuần chưa chuyển (`PENDING_TRANSFER -> CANCELLED`) và hoàn trả tiền
   * về lại `cooperatives.wallet_balance` kèm bút toán `PAYOUT_REVERSAL`.
   * Thứ tự khóa: `PayoutBatch -> Cooperative`.
   */
  async cancelPayoutBatchWithLock(
    adminId: string,
    batchId: string,
    dto: CancelPayoutBatchDto,
  ): Promise<PayoutBatchResponse> {
    const trimmedNote = dto.note.trim();
    if (!trimmedNote) {
      throw new BadRequestException({
        code: 'INVALID_CANCEL_NOTE',
        message: 'Lý do hủy lệnh chi trả (note) không được để trống',
      });
    }

    return this.dataSource.transaction(async (manager) => {
      const batch = await manager.findOne(PayoutBatch, {
        where: { id: batchId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!batch) {
        throw new NotFoundException({
          code: 'PAYOUT_BATCH_NOT_FOUND',
          message: 'Không tìm thấy bảng kê chi trả tuần (SOA)',
        });
      }

      if (batch.status !== PayoutBatchStatus.PENDING_TRANSFER) {
        throw new ConflictException({
          code: 'PAYOUT_BATCH_INVALID_STATUS',
          message: `Không thể hủy bảng kê ở trạng thái ${batch.status} (chỉ hủy được khi đang PENDING_TRANSFER)`,
        });
      }

      const cooperative = await manager.findOne(Cooperative, {
        where: { id: batch.coopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cooperative) {
        throw new NotFoundException({
          code: 'COOPERATIVE_NOT_FOUND',
          message: 'Không tìm thấy hợp tác xã gắn với bảng kê chi trả',
        });
      }

      const currentWallet = Math.round(Number(cooperative.walletBalance));
      const reversalAmount = Math.round(Number(batch.totalAmount));
      cooperative.walletBalance = currentWallet + reversalAmount;
      await manager.save(Cooperative, cooperative);

      batch.status = PayoutBatchStatus.CANCELLED;
      batch.note = `${trimmedNote} (Admin hủy: ${adminId})`;
      await manager.save(PayoutBatch, batch);

      await manager.save(
        WalletTransaction,
        manager.create(WalletTransaction, {
          coopId: cooperative.id,
          subOrderId: null,
          payoutBatchId: batch.id,
          bucket: WalletBucket.AVAILABLE,
          entryType: WalletTransactionType.PAYOUT_REVERSAL,
          amount: reversalAmount,
          balanceAfter: cooperative.walletBalance,
          note: `Hoàn lại ví khả dụng do hủy bảng kê chi trả ${batch.statementCode}: ${trimmedNote}`,
        }),
      );

      const reloaded = await manager.findOne(PayoutBatch, {
        where: { id: batch.id },
        relations: { cooperative: true },
      });
      return mapPayoutBatchToResponse(reloaded ?? batch);
    });
  }

  /**
   * Công cụ Demo (chỉ bật khi `ENABLE_PAYMENT_DEMO_TOOLS=true`):
   * Tua nhanh mốc `escrow_release_at` về quá khứ 1 phút (và giải ngân luôn nếu `autoRelease = true`).
   */
  fastForwardEscrowForDemo(
    subOrderId: string,
    autoRelease: boolean,
  ): Promise<DemoFastForwardEscrowResponse> {
    return this.dataSource.transaction(async (manager) => {
      const subLookup = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: subOrderId },
      });
      if (!subLookup) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subLookup.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      const subOrder = await manager.findOne(SubOrder, {
        where: { id: subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order || !subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }
      if (subOrder.orderStatus !== SubOrderStatus.DELIVERED) {
        throw new ConflictException({
          code: 'SUB_ORDER_NOT_DELIVERED',
          message:
            'Chỉ có thể tua nhanh Escrow khi đơn con đang ở trạng thái DELIVERED',
        });
      }

      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!ledger) {
        throw new NotFoundException({
          code: 'SPLIT_LEDGER_NOT_FOUND',
          message: 'Không tìm thấy sổ cái phân tách tiền của đơn con',
        });
      }
      if (ledger.escrowStatus !== EscrowStatus.HELD) {
        throw new ConflictException({
          code: 'INVALID_ESCROW_STATUS',
          message: `Ký quỹ đang ở trạng thái ${ledger.escrowStatus}, không thể tua nhanh`,
        });
      }

      const pastDate = new Date(Date.now() - 60_000);
      ledger.escrowReleaseAt = pastDate;
      await manager.save(SplitLedger, ledger);

      if (autoRelease) {
        const cooperative = await manager.findOne(Cooperative, {
          where: { id: ledger.coopId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!cooperative) {
          throw new NotFoundException({
            code: 'COOPERATIVE_NOT_FOUND',
            message: 'Không tìm thấy hợp tác xã để giải ngân Demo',
          });
        }

        await releaseEscrowInsideTx(manager, {
          ledger,
          cooperative,
          note: `[DEMO] Tua nhanh và giải ngân Escrow ngay cho đơn ${order.orderCode}`,
        });
      }

      return {
        subOrderId: subOrder.id,
        escrowStatus: ledger.escrowStatus,
        escrowReleaseAt: pastDate,
        releasedImmediately: autoRelease,
      };
    });
  }
}
