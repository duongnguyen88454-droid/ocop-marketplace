import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentMethod,
  RefundReasonType,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { OrdersCommandRepository } from '../../orders/repositories/orders-command.repository.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { Payment } from '../entities/payment.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';
import { releaseEscrowInsideTx } from '../utils/escrow-ledger.helper.js';

const CRON_BATCH_LIMIT = 50;
const RECONCILE_AGE_MS = 2 * 60 * 1000;

const LOCK_RECONCILE_PAYMENTS = 900_201;
const LOCK_EXPIRE_UNPAID_ORDERS = 900_202;
const LOCK_EXPIRE_HTX_CONFIRM = 900_203;
const LOCK_RELEASE_ESCROW_48H = 900_204;

/**
 * Service chạy các Cronjob nền cho Payment Pay-First, SLA 24h & Escrow 48h.
 * - Mỗi job dùng PostgreSQL session-level `pg_try_advisory_lock` trên kết nối riêng (`QueryRunner`)
 *   để tránh chạy chồng chéo giữa nhiều instance hoặc chu kỳ trước chưa xong.
 * - Mỗi bản ghi được xử lý trong Transaction độc lập theo đúng thứ tự khóa dòng chuẩn chống Deadlock.
 */
@Injectable()
export class PaymentCronService {
  private readonly logger = new Logger(PaymentCronService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly gatewayRegistry: PaymentGatewayRegistry,
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  /**
   * Cron 1 (mỗi 2 phút): Đối soát bù cho các phiên `payments` đang `PENDING` quá 2 phút chưa nhận webhook.
   */
  @Cron('*/2 * * * *')
  async reconcilePendingPayments(): Promise<number> {
    let processed = 0;
    await this.withAdvisoryLock(LOCK_RECONCILE_PAYMENTS, async () => {
      const cutoff = new Date(Date.now() - RECONCILE_AGE_MS);
      const pendingPayments = await this.dataSource
        .getRepository(Payment)
        .createQueryBuilder('pay')
        .where('pay.status = :status', { status: PaymentAttemptStatus.PENDING })
        .andWhere('pay.method = :method', { method: PaymentMethod.VNPAY })
        .andWhere('pay.createdAt <= :cutoff', { cutoff })
        .orderBy('pay.createdAt', 'ASC')
        .take(CRON_BATCH_LIMIT)
        .getMany();

      for (const payment of pendingPayments) {
        try {
          const outcome = await this.reconcileSinglePayment(payment);
          if (outcome) processed += 1;
        } catch (err) {
          this.logger.warn(
            `Lỗi đối soát payment ${payment.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    });
    return processed;
  }

  /**
   * Cron 2 (mỗi 1 phút): Hủy đơn chưa thanh toán quá hạn TTL 15 phút (`FAILED` / `CANCELLED`),
   * bắt buộc query bù cổng thanh toán lần cuối trước khi hủy đơn và hoàn kho FEFO.
   */
  @Cron('*/1 * * * *')
  async expireUnpaidOrders(): Promise<number> {
    let expiredCount = 0;
    await this.withAdvisoryLock(LOCK_EXPIRE_UNPAID_ORDERS, async () => {
      const now = new Date();
      const overdueOrders = await this.dataSource
        .getRepository(Order)
        .createQueryBuilder('ord')
        .where('ord.paymentStatus IN (:...statuses)', {
          statuses: [OrderPaymentStatus.UNPAID, OrderPaymentStatus.PENDING],
        })
        .andWhere('ord.paymentExpiresAt IS NOT NULL')
        .andWhere('ord.paymentExpiresAt < :now', { now })
        .orderBy('ord.paymentExpiresAt', 'ASC')
        .take(CRON_BATCH_LIMIT)
        .getMany();

      for (const order of overdueOrders) {
        try {
          // Bước A: Đối soát bù lần cuối tất cả phiên PENDING của đơn này (ngoài transaction hủy)
          const pendingPayments = await this.dataSource
            .getRepository(Payment)
            .find({
              where: {
                orderId: order.id,
                method: PaymentMethod.VNPAY,
                status: PaymentAttemptStatus.PENDING,
              },
            });

          for (const payment of pendingPayments) {
            await this.reconcileSinglePayment(payment);
          }

          // Bước B: Mở Transaction khóa Order -> SubOrder (id ASC) -> ProductBatch -> Payment để hủy & hoàn kho
          const didExpire = await this.dataSource.transaction(
            async (manager) => {
              const lockedOrder = await manager.findOne(Order, {
                where: { id: order.id },
                lock: { mode: 'pessimistic_write' },
              });
              if (
                !lockedOrder ||
                (lockedOrder.paymentStatus !== OrderPaymentStatus.UNPAID &&
                  lockedOrder.paymentStatus !== OrderPaymentStatus.PENDING) ||
                !lockedOrder.paymentExpiresAt ||
                lockedOrder.paymentExpiresAt.getTime() >= Date.now()
              ) {
                return false;
              }

              const subOrders = await manager
                .createQueryBuilder(SubOrder, 'so')
                .where('so.orderId = :orderId', { orderId: lockedOrder.id })
                .orderBy('so.id', 'ASC')
                .setLock('pessimistic_write')
                .getMany();

              for (const subOrder of subOrders) {
                if (subOrder.orderStatus === SubOrderStatus.PENDING) {
                  await this.ordersCommandRepository.restoreBatchesInsideTx(
                    manager,
                    subOrder.id,
                  );
                  subOrder.orderStatus = SubOrderStatus.CANCELLED;
                  subOrder.rejectReason = 'Hết thời hạn thanh toán (15 phút)';
                }
              }
              if (subOrders.length > 0) {
                await manager.save(SubOrder, subOrders);
              }

              lockedOrder.paymentStatus = OrderPaymentStatus.FAILED;
              await manager.save(Order, lockedOrder);

              const stalePayments = await manager
                .createQueryBuilder(Payment, 'pay')
                .where('pay.orderId = :orderId', { orderId: lockedOrder.id })
                .andWhere('pay.status = :pending', {
                  pending: PaymentAttemptStatus.PENDING,
                })
                .orderBy('pay.id', 'ASC')
                .setLock('pessimistic_write')
                .getMany();

              for (const pay of stalePayments) {
                pay.status = PaymentAttemptStatus.EXPIRED;
              }
              if (stalePayments.length > 0) {
                await manager.save(Payment, stalePayments);
              }

              return true;
            },
          );

          if (didExpire) expiredCount += 1;
        } catch (err) {
          this.logger.warn(
            `Lỗi hủy đơn quá hạn ${order.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    });
    return expiredCount;
  }

  /**
   * Cron 3 (mỗi 5 phút): Hủy đơn con HTX không xác nhận trong 24h (`confirm_deadline_at`),
   * tái sử dụng helper hoàn kho + hoàn Escrow + sinh `refunds` nguồn `HTX_CONFIRM_TIMEOUT`.
   */
  @Cron('*/5 * * * *')
  async expireOverdueConfirmSubOrders(): Promise<number> {
    let cancelledCount = 0;
    await this.withAdvisoryLock(LOCK_EXPIRE_HTX_CONFIRM, async () => {
      const now = new Date();
      const overdueSubs = await this.dataSource
        .getRepository(SubOrder)
        .createQueryBuilder('so')
        .innerJoin('so.order', 'ord')
        .where('so.orderStatus = :pending', { pending: SubOrderStatus.PENDING })
        .andWhere('so.confirmDeadlineAt IS NOT NULL')
        .andWhere('so.confirmDeadlineAt < :now', { now })
        .andWhere('ord.paymentStatus IN (:...paidStatuses)', {
          paidStatuses: [
            OrderPaymentStatus.PAID,
            OrderPaymentStatus.PARTIALLY_REFUNDED,
          ],
        })
        .orderBy('so.confirmDeadlineAt', 'ASC')
        .take(CRON_BATCH_LIMIT)
        .getMany();

      for (const item of overdueSubs) {
        try {
          const didCancel = await this.dataSource.transaction(
            async (manager) => {
              const order = await manager.findOne(Order, {
                where: { id: item.orderId },
                lock: { mode: 'pessimistic_write' },
              });
              const subOrder = await manager.findOne(SubOrder, {
                where: { id: item.id },
                lock: { mode: 'pessimistic_write' },
              });

              if (
                !order ||
                !subOrder ||
                subOrder.orderStatus !== SubOrderStatus.PENDING ||
                !subOrder.confirmDeadlineAt ||
                subOrder.confirmDeadlineAt.getTime() >= Date.now()
              ) {
                return false;
              }

              await this.ordersCommandRepository.cancelSubOrderAndRefundEscrowInsideTx(
                manager,
                {
                  order,
                  subOrder,
                  reason: 'Quá thời hạn 24 giờ hợp tác xã xác nhận đơn',
                  refundReasonType: RefundReasonType.HTX_CONFIRM_TIMEOUT,
                  refundAdminNote:
                    'Tự động hủy đơn con do HTX quá hạn 24h không xác nhận',
                  walletNote: `Thu hồi tiền tạm giữ do quá hạn 24h HTX xác nhận đơn ${order.orderCode}`,
                },
              );
              return true;
            },
          );

          if (didCancel) cancelledCount += 1;
        } catch (err) {
          this.logger.warn(
            `Lỗi tự hủy đơn con quá hạn confirm ${item.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    });
    return cancelledCount;
  }

  /**
   * Cron 4 (mỗi 5 phút): Tự động giải ngân Escrow 48h sau `DELIVERED` cho các đơn không có khiếu nại (`HELD`).
   */
  @Cron('*/5 * * * *')
  async releaseEscrowAfter48h(): Promise<number> {
    let releasedCount = 0;
    await this.withAdvisoryLock(LOCK_RELEASE_ESCROW_48H, async () => {
      const now = new Date();
      const dueLedgers = await this.dataSource
        .getRepository(SplitLedger)
        .createQueryBuilder('led')
        .where('led.escrowStatus = :held', { held: EscrowStatus.HELD })
        .andWhere('led.escrowReleaseAt IS NOT NULL')
        .andWhere('led.escrowReleaseAt <= :now', { now })
        .orderBy('led.escrowReleaseAt', 'ASC')
        .take(CRON_BATCH_LIMIT)
        .getMany();

      for (const item of dueLedgers) {
        try {
          const didRelease = await this.dataSource.transaction(
            async (manager) => {
              const subMeta = await manager.findOne(SubOrder, {
                select: { id: true, orderId: true },
                where: { id: item.subOrderId },
              });
              if (!subMeta) return false;

              const order = await manager.findOne(Order, {
                where: { id: subMeta.orderId },
                lock: { mode: 'pessimistic_write' },
              });
              const subOrder = await manager.findOne(SubOrder, {
                where: { id: subMeta.id },
                lock: { mode: 'pessimistic_write' },
              });
              const ledger = await manager.findOne(SplitLedger, {
                where: { id: item.id },
                lock: { mode: 'pessimistic_write' },
              });

              if (
                !order ||
                !subOrder ||
                !ledger ||
                subOrder.orderStatus !== SubOrderStatus.DELIVERED ||
                ledger.escrowStatus !== EscrowStatus.HELD ||
                !ledger.escrowReleaseAt ||
                ledger.escrowReleaseAt.getTime() > Date.now()
              ) {
                return false;
              }

              const cooperative = await manager.findOne(Cooperative, {
                where: { id: ledger.coopId },
                lock: { mode: 'pessimistic_write' },
              });
              if (!cooperative) return false;

              await releaseEscrowInsideTx(manager, {
                ledger,
                cooperative,
                note: `Tự động giải ngân Escrow sau 48h không khiếu nại cho đơn ${order.orderCode}`,
              });
              return true;
            },
          );

          if (didRelease) releasedCount += 1;
        } catch (err) {
          this.logger.warn(
            `Lỗi giải ngân Escrow 48h cho ledger ${item.id}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    });
    return releasedCount;
  }

  private async reconcileSinglePayment(payment: Payment): Promise<boolean> {
    const provider = this.gatewayRegistry.getProvider(payment.method);
    const statusRes = await provider.queryStatus(payment.txnRef, payment);

    if (statusRes.resolvedStatus === 'PAID') {
      await this.paymentsCommandRepository.handleVerifiedPaymentSuccess({
        txnRef: payment.txnRef,
        verifiedAmount: statusRes.amount ?? payment.amount,
        gatewayTxnNo: statusRes.gatewayTxnNo ?? `RECON-${payment.txnRef}`,
        rawCallback: statusRes.rawPayload ?? { source: 'CRON_RECONCILE' },
      });
      return true;
    }

    if (statusRes.resolvedStatus === 'FAILED') {
      await this.paymentsCommandRepository.markPaymentAttemptFailed(
        payment.txnRef,
        statusRes.gatewayTxnNo ?? '',
        statusRes.rawPayload ?? { source: 'CRON_RECONCILE' },
      );
      return true;
    }

    return false;
  }

  /**
   * Thuê 1 connection cố định (`QueryRunner`) và mở Transaction ngắn chỉ giữ khóa `pg_try_advisory_xact_lock`.
   * Cách này an toàn tuyệt đối trên Neon `-pooler` (PgBouncer Transaction Pooling mode) và tự động
   * nhả khóa khi rollback/đóng connection, không bao giờ kẹt session advisory lock.
   */
  private async withAdvisoryLock(
    lockKey: number,
    fn: () => Promise<void>,
  ): Promise<void> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    try {
      await qr.startTransaction();
      const rows = (await qr.query(
        'SELECT pg_try_advisory_xact_lock($1) AS locked',
        [lockKey],
      )) as { locked: boolean }[];
      const acquired = Boolean(rows[0]?.locked);
      if (!acquired) {
        return;
      }
      await fn();
    } finally {
      if (qr.isTransactionActive) {
        try {
          await qr.rollbackTransaction();
        } catch {
          // Bỏ qua nếu connection đã đóng
        }
      }
      await qr.release();
    }
  }
}
