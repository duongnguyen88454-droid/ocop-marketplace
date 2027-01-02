import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ListAdminPayoutBatchesQueryDto } from '../dto/list-payout-batches.query.dto.js';
import { PayoutBatch } from '../entities/payout-batch.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type {
  PayoutBatchDetailResponse,
  PayoutBatchResponse,
} from '../interfaces/payout-batch.interface.js';
import {
  mapPayoutBatchDetailToResponse,
  mapPayoutBatchToResponse,
} from '../mappers/payout-batch.mapper.js';

/**
 * Repository chuyên trách truy vấn ĐỌC bảng kê đối soát tuần (SOA) cho Admin và HTX.
 */
@Injectable()
export class PayoutBatchesQueryRepository {
  constructor(
    @InjectRepository(PayoutBatch)
    private readonly payoutBatchRepo: Repository<PayoutBatch>,
    @InjectRepository(SplitLedger)
    private readonly splitLedgerRepo: Repository<SplitLedger>,
    @InjectRepository(WalletTransaction)
    private readonly walletTxRepo: Repository<WalletTransaction>,
  ) {}

  /**
   * Liệt kê danh sách bảng kê SOA theo bộ lọc `status`, `coopId` (Admin dùng tự do, HTX bị khóa cứng theo `coopId` của mình).
   */
  async listPayoutBatches(
    query: ListAdminPayoutBatchesQueryDto,
    scopedCoopId?: string,
  ): Promise<{ items: PayoutBatchResponse[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.payoutBatchRepo
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.cooperative', 'coop');

    const effectiveCoopId = scopedCoopId ?? query.coopId;
    if (effectiveCoopId) {
      qb.andWhere('batch.coopId = :coopId', { coopId: effectiveCoopId });
    }
    if (query.status) {
      qb.andWhere('batch.status = :status', { status: query.status });
    }

    qb.orderBy({ 'batch.createdAt': 'DESC', 'batch.id': 'DESC' })
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    return {
      items: rows.map(mapPayoutBatchToResponse),
      total,
    };
  }

  /**
   * Xem chi tiết bảng kê đối soát tuần (SOA) kèm danh sách các sổ cái đã giải ngân trong kỳ `[periodStart, periodEnd]` (UTC+7).
   */
  async getPayoutBatchDetail(
    batchId: string,
    scopedCoopId?: string,
  ): Promise<PayoutBatchDetailResponse> {
    const batch = await this.payoutBatchRepo.findOne({
      where: { id: batchId },
      relations: { cooperative: true },
    });

    if (!batch) {
      throw new NotFoundException({
        code: 'PAYOUT_BATCH_NOT_FOUND',
        message: 'Không tìm thấy bảng kê chi trả tuần (SOA)',
      });
    }

    if (scopedCoopId && batch.coopId !== scopedCoopId) {
      throw new ForbiddenException({
        code: 'PAYOUT_BATCH_FORBIDDEN',
        message: 'Bạn không có quyền xem bảng kê chi trả của hợp tác xã khác',
      });
    }

    const includedLedgerIds = batch.bankSnapshot?.includedLedgerIds;
    const ledgerQb = this.splitLedgerRepo
      .createQueryBuilder('led')
      .leftJoinAndSelect('led.subOrder', 'subOrder')
      .leftJoinAndSelect('subOrder.order', 'order');

    if (includedLedgerIds && includedLedgerIds.length > 0) {
      ledgerQb
        .where('led.id IN (:...ledgerIds)', { ledgerIds: includedLedgerIds })
        .orderBy('led.releasedAt', 'ASC');
    } else {
      const startAt = new Date(`${batch.periodStart}T00:00:00+07:00`);
      const endAt = new Date(`${batch.periodEnd}T23:59:59.999+07:00`);
      ledgerQb
        .where('led.coopId = :coopId', { coopId: batch.coopId })
        .andWhere('led.releasedAmount > 0')
        .andWhere('led.releasedAt IS NOT NULL')
        .andWhere('led.releasedAt >= :startAt AND led.releasedAt <= :endAt', {
          startAt,
          endAt,
        })
        .orderBy('led.releasedAt', 'ASC');
    }

    const ledgers = await ledgerQb.getMany();

    const walletTxs = await this.walletTxRepo.find({
      where: { payoutBatchId: batch.id },
      order: { createdAt: 'ASC' },
    });

    return mapPayoutBatchDetailToResponse(batch, ledgers, walletTxs);
  }
}
