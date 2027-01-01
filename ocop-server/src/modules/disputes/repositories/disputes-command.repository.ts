import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { DataSource } from 'typeorm';
import {
  DisputeDecision,
  DisputeStatus,
  EscrowStatus,
  OrderPaymentStatus,
  RefundReasonType,
  RefundStatus,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import paymentConfig from '../../../config/payment.config.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Refund } from '../../payments/entities/refund.entity.js';
import { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../../payments/entities/wallet-transaction.entity.js';
import { releaseEscrowInsideTx } from '../../payments/utils/escrow-ledger.helper.js';
import { Product } from '../../products/entities/product.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import type { ResolveDisputeDto } from '../dto/resolve-dispute.dto.js';
import { Dispute } from '../entities/dispute.entity.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { mapDisputeToResponse } from '../mappers/dispute.mapper.js';

/**
 * Repository chuyên trách truy vấn GHI (Command) cho luồng khiếu nại trực tuyến ODR:
 * - Buyer mở khiếu nại trong 48h sau giao hàng -> đóng băng `SplitLedger` (`FROZEN`).
 * - Admin phân xử ODR (`RELEASE` | `REFUND` | `PARTIAL_REFUND`) theo đúng thứ tự khóa chống deadlock.
 */
@Injectable()
export class DisputesCommandRepository {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(paymentConfig.KEY)
    private readonly paymentCfg: ConfigType<typeof paymentConfig>,
  ) {}

  /**
   * Buyer mở khiếu nại ODR trên 1 đơn con (`POST /api/v1/sub-orders/:subOrderId/disputes`).
   * Thứ tự khóa chống deadlock: `Order -> SubOrder -> SplitLedger`.
   */
  openDisputeWithLock(
    buyerId: string,
    subOrderId: string,
    dto: OpenDisputeDto,
  ): Promise<DisputeResponse> {
    const trimmedReason = dto.reason.trim();
    const trimmedEvidenceUrl = dto.evidenceUrl.trim();
    const trimmedBatchCode = dto.batchCode?.trim() || null;

    if (!trimmedReason) {
      throw new BadRequestException({
        code: 'INVALID_DISPUTE_REASON',
        message: 'Lý do khiếu nại không được chỉ chứa khoảng trắng',
      });
    }
    if (!trimmedEvidenceUrl) {
      throw new BadRequestException({
        code: 'INVALID_EVIDENCE_URL',
        message: 'Bằng chứng khiếu nại (evidenceUrl) không được để trống',
      });
    }

    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Xác định orderId trước rồi khóa `Order -> SubOrder` theo đúng chuẩn chống deadlock
      const subOrderLookup = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: subOrderId },
      });
      if (!subOrderLookup) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subOrderLookup.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng tổng của đơn con này',
        });
      }
      if (order.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'SUB_ORDER_FORBIDDEN',
          message: 'Bạn không có quyền khiếu nại đơn hàng của người mua khác',
        });
      }

      const subOrder = await manager.findOne(SubOrder, {
        where: { id: subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      // Bước 2: Kiểm tra điều kiện trạng thái DELIVERED, chưa confirm-receipt, và còn trong cửa sổ 48h
      if (subOrder.orderStatus !== SubOrderStatus.DELIVERED) {
        throw new ConflictException({
          code: 'SUB_ORDER_NOT_DELIVERED',
          message:
            'Chỉ có thể mở khiếu nại ODR khi đơn con đang ở trạng thái DELIVERED',
        });
      }
      if (subOrder.buyerConfirmedAt) {
        throw new ConflictException({
          code: 'RECEIPT_ALREADY_CONFIRMED',
          message:
            'Đơn con đã được xác nhận nhận hàng tốt, cửa sổ khiếu nại ODR đã đóng',
        });
      }

      const existingDispute = await manager.findOne(Dispute, {
        where: { subOrderId },
      });
      if (existingDispute) {
        throw new ConflictException({
          code: 'DISPUTE_ALREADY_EXISTS',
          message: 'Đơn hàng con này đã có hồ sơ khiếu nại ODR trước đó',
        });
      }

      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!ledger) {
        throw new NotFoundException({
          code: 'SPLIT_LEDGER_NOT_FOUND',
          message: 'Không tìm thấy sổ cái phân tách tiền của đơn con này',
        });
      }
      if (ledger.escrowStatus !== EscrowStatus.HELD) {
        throw new ConflictException({
          code: 'DISPUTE_WINDOW_CLOSED',
          message: `Không thể mở khiếu nại vì ký quỹ đang ở trạng thái ${ledger.escrowStatus}`,
        });
      }

      const now = new Date();
      const deadline =
        ledger.escrowReleaseAt ??
        (subOrder.deliveredAt
          ? new Date(
              subOrder.deliveredAt.getTime() +
                this.paymentCfg.escrowHoldHours * 3_600_000,
            )
          : null);

      if (!deadline || now.getTime() > deadline.getTime()) {
        throw new ConflictException({
          code: 'DISPUTE_WINDOW_EXPIRED',
          message: `Đã quá thời hạn khiếu nại ${this.paymentCfg.escrowHoldHours} giờ kể từ lúc giao hàng`,
        });
      }

      // Bước 3: Đóng băng riêng SplitLedger (`FROZEN`) để Cronjob 48h bỏ qua và tạo Dispute `OPEN`
      ledger.escrowStatus = EscrowStatus.FROZEN;
      await manager.save(SplitLedger, ledger);

      const createdDispute = await manager.save(
        Dispute,
        manager.create(Dispute, {
          subOrderId: subOrder.id,
          buyerId,
          reason: trimmedReason,
          evidenceUrl: trimmedEvidenceUrl,
          batchCode: trimmedBatchCode,
          status: DisputeStatus.OPEN,
        }),
      );

      const reloaded = await manager.findOne(Dispute, {
        where: { id: createdDispute.id },
        relations: {
          subOrder: {
            order: true,
            cooperative: true,
          },
        },
      });

      return mapDisputeToResponse(reloaded ?? createdDispute);
    });
  }

  /**
   * Admin phân xử khiếu nại ODR (`POST /api/v1/admin/disputes/:disputeId/resolve`).
   * Thứ tự khóa bắt buộc: `Order -> SubOrder -> Dispute -> SplitLedger -> Cooperative`.
   */
  resolveDisputeWithLock(
    adminId: string,
    disputeId: string,
    dto: ResolveDisputeDto,
  ): Promise<DisputeResponse> {
    const trimmedNote = dto.note.trim();
    if (!trimmedNote) {
      throw new BadRequestException({
        code: 'INVALID_ADMIN_NOTE',
        message: 'Ghi chú phân xử không được để trống',
      });
    }

    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Định vị `orderId` & `subOrderId` trước để khóa theo đúng thứ tự chuẩn
      const disputeLookup = await manager.findOne(Dispute, {
        select: { id: true, subOrderId: true },
        where: { id: disputeId },
      });
      if (!disputeLookup) {
        throw new NotFoundException({
          code: 'DISPUTE_NOT_FOUND',
          message: 'Không tìm thấy hồ sơ khiếu nại ODR',
        });
      }

      const subOrderLookup = await manager.findOne(SubOrder, {
        select: { id: true, orderId: true },
        where: { id: disputeLookup.subOrderId },
      });
      if (!subOrderLookup) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con gắn với khiếu nại này',
        });
      }

      const order = await manager.findOne(Order, {
        where: { id: subOrderLookup.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng tổng',
        });
      }

      const subOrder = await manager.findOne(SubOrder, {
        where: { id: subOrderLookup.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!subOrder) {
        throw new NotFoundException({
          code: 'SUB_ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng con',
        });
      }

      const dispute = await manager.findOne(Dispute, {
        where: { id: disputeId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!dispute) {
        throw new NotFoundException({
          code: 'DISPUTE_NOT_FOUND',
          message: 'Không tìm thấy hồ sơ khiếu nại ODR',
        });
      }
      if (dispute.status === DisputeStatus.RESOLVED) {
        throw new ConflictException({
          code: 'DISPUTE_ALREADY_RESOLVED',
          message: 'Hồ sơ khiếu nại này đã được phân xử trước đó',
        });
      }

      const ledger = await manager.findOne(SplitLedger, {
        where: { subOrderId: subOrder.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!ledger) {
        throw new NotFoundException({
          code: 'SPLIT_LEDGER_NOT_FOUND',
          message: 'Không tìm thấy sổ cái phân tách tiền của đơn con này',
        });
      }
      if (ledger.escrowStatus !== EscrowStatus.FROZEN) {
        throw new ConflictException({
          code: 'INVALID_ESCROW_STATUS',
          message: `Chỉ có thể phân xử khi ký quỹ đang FROZEN (hiện tại: ${ledger.escrowStatus})`,
        });
      }

      const cooperative = await manager.findOne(Cooperative, {
        where: { id: subOrder.coopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cooperative) {
        throw new NotFoundException({
          code: 'COOPERATIVE_NOT_FOUND',
          message: 'Không tìm thấy hợp tác xã liên quan đến khiếu nại',
        });
      }

      const now = new Date();
      let resolvedRefundAmount: number | null = null;

      // Bước 2: Phân nhánh xử lý dòng tiền theo phán quyết của Admin
      if (dto.decision === DisputeDecision.RELEASE) {
        await releaseEscrowInsideTx(manager, {
          ledger,
          cooperative,
          now,
          note: `Admin phân xử ODR RELEASE cho đơn ${order.orderCode}: ${trimmedNote}`,
        });
      } else if (dto.decision === DisputeDecision.REFUND) {
        const currentEscrow = Math.round(Number(cooperative.escrowBalance));
        if (currentEscrow < ledger.netCoopAmount) {
          throw new ConflictException({
            code: 'INSUFFICIENT_ESCROW_BALANCE',
            message: 'Số dư ví tạm giữ của HTX không đủ để hoàn toàn bộ đơn',
          });
        }

        cooperative.escrowBalance = currentEscrow - ledger.netCoopAmount;
        await manager.save(Cooperative, cooperative);

        ledger.escrowStatus = EscrowStatus.REFUNDED;
        ledger.refundedAmount = ledger.grossAmount;
        await manager.save(SplitLedger, ledger);

        subOrder.orderStatus = SubOrderStatus.RETURNED;
        await manager.save(SubOrder, subOrder);

        // Giảm trừ atomic `products.sold_count` theo `productId ASC` để đồng bộ 1 nguồn sự thật với `#22 deliver`
        const subItems = await manager.find(SubOrderItem, {
          where: { subOrderId: subOrder.id },
        });
        const returnQtyByProduct = new Map<string, number>();
        for (const item of subItems) {
          returnQtyByProduct.set(
            item.productId,
            (returnQtyByProduct.get(item.productId) ?? 0) + item.quantity,
          );
        }
        for (const productId of Array.from(returnQtyByProduct.keys()).sort()) {
          const qty = returnQtyByProduct.get(productId) ?? 0;
          if (qty > 0) {
            await manager
              .createQueryBuilder()
              .update(Product)
              .set({
                soldCount: () => `GREATEST(0, "sold_count" - ${Math.round(qty)})`,
              })
              .where('id = :productId', { productId })
              .execute();
          }
        }

        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            coopId: cooperative.id,
            subOrderId: subOrder.id,
            payoutBatchId: null,
            bucket: WalletBucket.ESCROW,
            entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
            amount: -ledger.netCoopAmount,
            balanceAfter: cooperative.escrowBalance,
            note: `Trừ ví tạm giữ do Admin phân xử ODR REFUND đơn ${order.orderCode}`,
          }),
        );

        await manager.save(
          Refund,
          manager.create(Refund, {
            orderId: order.id,
            subOrderId: subOrder.id,
            paymentId: null,
            buyerId: order.buyerId,
            amount: ledger.grossAmount,
            reasonType: RefundReasonType.DISPUTE_REFUND,
            status: RefundStatus.PENDING,
            adminNote: trimmedNote,
          }),
        );

        const siblingSubOrders = await manager.find(SubOrder, {
          select: { id: true, orderStatus: true },
          where: { orderId: order.id },
        });
        const allCancelledOrReturned = siblingSubOrders.every(
          (so) =>
            so.orderStatus === SubOrderStatus.CANCELLED ||
            so.orderStatus === SubOrderStatus.RETURNED,
        );
        order.paymentStatus = allCancelledOrReturned
          ? OrderPaymentStatus.REFUNDED
          : OrderPaymentStatus.PARTIALLY_REFUNDED;
        await manager.save(Order, order);

        resolvedRefundAmount = ledger.grossAmount;
      } else {
        // Nhánh PARTIAL_REFUND: kiểm tra refundAmount trong [1, ledger.netCoopAmount], phần còn lại trả về ví khả dụng HTX
        const requestedRefund = dto.refundAmount;
        if (
          requestedRefund === undefined ||
          !Number.isInteger(requestedRefund) ||
          requestedRefund < 1 ||
          requestedRefund > ledger.netCoopAmount
        ) {
          throw new BadRequestException({
            code: 'INVALID_REFUND_AMOUNT',
            message: `Với PARTIAL_REFUND, refundAmount phải là số nguyên trong khoảng [1, ${ledger.netCoopAmount}]`,
          });
        }

        const currentEscrow = Math.round(Number(cooperative.escrowBalance));
        const currentAvailable = Math.round(Number(cooperative.walletBalance));
        if (currentEscrow < ledger.netCoopAmount) {
          throw new ConflictException({
            code: 'INSUFFICIENT_ESCROW_BALANCE',
            message: 'Số dư ví tạm giữ của HTX không đủ để đối soát hoàn một phần',
          });
        }

        const coopRemainder = ledger.netCoopAmount - requestedRefund;
        cooperative.escrowBalance = currentEscrow - ledger.netCoopAmount;
        cooperative.walletBalance = currentAvailable + coopRemainder;
        await manager.save(Cooperative, cooperative);

        ledger.escrowStatus = EscrowStatus.REFUNDED;
        ledger.refundedAmount = requestedRefund;
        ledger.releasedAmount = coopRemainder;
        ledger.releasedAt = coopRemainder > 0 ? now : null;
        await manager.save(SplitLedger, ledger);

        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            coopId: cooperative.id,
            subOrderId: subOrder.id,
            payoutBatchId: null,
            bucket: WalletBucket.ESCROW,
            entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
            amount: -ledger.netCoopAmount,
            balanceAfter: cooperative.escrowBalance,
            note: `Tất toán ví tạm giữ do ODR PARTIAL_REFUND đơn ${order.orderCode}`,
          }),
        );

        if (coopRemainder > 0) {
          await manager.save(
            WalletTransaction,
            manager.create(WalletTransaction, {
              coopId: cooperative.id,
              subOrderId: subOrder.id,
              payoutBatchId: null,
              bucket: WalletBucket.AVAILABLE,
              entryType: WalletTransactionType.ESCROW_RELEASE,
              amount: coopRemainder,
              balanceAfter: cooperative.walletBalance,
              note: `Giải ngân phần còn lại sau ODR PARTIAL_REFUND đơn ${order.orderCode}`,
            }),
          );
        }

        await manager.save(
          Refund,
          manager.create(Refund, {
            orderId: order.id,
            subOrderId: subOrder.id,
            paymentId: null,
            buyerId: order.buyerId,
            amount: requestedRefund,
            reasonType: RefundReasonType.DISPUTE_PARTIAL_REFUND,
            status: RefundStatus.PENDING,
            adminNote: trimmedNote,
          }),
        );

        order.paymentStatus = OrderPaymentStatus.PARTIALLY_REFUNDED;
        await manager.save(Order, order);

        resolvedRefundAmount = requestedRefund;
      }

      // Bước 3: Chốt hồ sơ khiếu nại sang trạng thái RESOLVED
      dispute.status = DisputeStatus.RESOLVED;
      dispute.decision = dto.decision;
      dispute.refundAmount = resolvedRefundAmount;
      dispute.adminNote = trimmedNote;
      dispute.resolvedBy = adminId;
      dispute.resolvedAt = now;
      await manager.save(Dispute, dispute);

      const reloaded = await manager.findOne(Dispute, {
        where: { id: dispute.id },
        relations: {
          subOrder: {
            order: true,
            cooperative: true,
          },
        },
      });

      return mapDisputeToResponse(reloaded ?? dispute);
    });
  }
}
