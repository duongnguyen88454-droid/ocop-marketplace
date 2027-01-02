import { ConflictException, NotFoundException } from '@nestjs/common';
import { In, type EntityManager } from 'typeorm';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  RefundReasonType,
  RefundStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Order } from '../../orders/entities/order.entity.js';
import { Payment } from '../entities/payment.entity.js';
import { Refund } from '../entities/refund.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';

// Tất cả phiếu chưa bị từ chối đều chiếm hạn mức, kể cả khi chưa chuyển tiền.
async function getRefundTotals(
  manager: EntityManager,
  payment: Payment,
  additional: number,
) {
  const rows = await manager.find(Refund, {
    select: { amount: true, status: true },
    where: {
      paymentId: payment.id,
      status: In([
        RefundStatus.PENDING,
        RefundStatus.PROCESSING,
        RefundStatus.COMPLETED,
      ]),
    },
  });
  let reserved = additional;
  let completed = 0;
  for (const row of rows) {
    reserved += row.amount;
    if (row.status === RefundStatus.COMPLETED) completed += row.amount;
  }
  if (!Number.isSafeInteger(reserved) || reserved > payment.amount)
    throw new ConflictException({
      code: 'REFUND_LIMIT_EXCEEDED',
      message: 'Tổng tiền đã hoàn và đang chờ hoàn vượt số tiền đã thu.',
    });
  return completed;
}

// Đơn tổng đã khóa. Khóa giao dịch PAID trước khi giữ hạn mức cho đơn con.
export async function reservePaidRefund(
  manager: EntityManager,
  order: Order,
  amount: number,
) {
  const payment = await manager.findOne(Payment, {
    where: { orderId: order.id, status: PaymentAttemptStatus.PAID },
    lock: { mode: 'pessimistic_write' },
  });
  if (!payment || payment.amount !== order.totalAmount)
    throw new ConflictException({
      code: 'PAID_PAYMENT_MISMATCH',
      message: 'Không tìm thấy giao dịch đã thu khớp giá trị đơn hàng.',
    });
  await getRefundTotals(manager, payment, amount);
  return payment.id;
}

// Chốt thủ công. Khóa theo đơn tổng để hai HTX cùng được hoàn không ghi đè số tiền của nhau.
export async function settleRefund(
  manager: EntityManager,
  refundId: string,
  adminId: string,
  ref: string,
  note?: string,
) {
  // Bước 1: Tra cứu trước, sau đó đọc lại phiếu dưới khóa ghi.
  const lookup = await manager.findOne(Refund, {
    select: { orderId: true },
    where: { id: refundId },
  });
  if (!lookup)
    throw new NotFoundException({
      code: 'REFUND_NOT_FOUND',
      message: 'Không tìm thấy phiếu hoàn tiền',
    });
  const order = await manager.findOne(Order, {
    where: { id: lookup.orderId },
    lock: { mode: 'pessimistic_write' },
  });
  if (!order) throw new ConflictException({code:'REFUND_PAYMENT_MISMATCH',message:'Không tìm thấy đơn hàng của phiếu hoàn.'});
  const refund = await manager.findOne(Refund, {
    where: { id: refundId, orderId: order.id },
    lock: { mode: 'pessimistic_write' },
  });
  if (!refund)
    throw new NotFoundException({
      code: 'REFUND_NOT_FOUND',
      message: 'Không tìm thấy phiếu hoàn tiền',
    });
  if (
    refund.status !== RefundStatus.PENDING &&
    refund.status !== RefundStatus.PROCESSING
  )
    throw new ConflictException({
      code: 'REFUND_ALREADY_FINALIZED',
      message: 'Phiếu đã được xử lý.',
    });
  // Bước 2: Phiếu tiền dư chỉ đối soát trên lần thanh toán dư, không đổi trạng thái đơn.
  const excess = refund.reasonType === RefundReasonType.OVERPAYMENT;
  if (!refund.paymentId || refund.buyerId !== order.buyerId)
    throw new ConflictException({
      code: 'REFUND_PAYMENT_MISMATCH',
      message: 'Phiếu không khớp giao dịch hoặc người mua.',
    });
  const payment = await manager.findOne(Payment, {
    where: {
      id: refund.paymentId,
      orderId: order.id,
      status: excess
        ? PaymentAttemptStatus.OVERPAYMENT
        : PaymentAttemptStatus.PAID,
    },
    lock: { mode: 'pessimistic_write' },
  });
  if (
    !payment ||
    (!excess && payment.amount !== order.totalAmount) ||
    (excess && refund.amount !== payment.amount)
  )
    throw new ConflictException({
      code: 'REFUND_PAYMENT_MISMATCH',
      message: 'Không đối chiếu được giao dịch gốc.',
    });
  const completed = await getRefundTotals(manager, payment, 0);
  if (!excess) {
    if (!refund.subOrderId) throw new ConflictException('Phiếu thiếu đơn con.');
    const subOrder = await manager.findOne(SubOrder, {
      where: { id: refund.subOrderId, orderId: order.id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!subOrder)
      throw new ConflictException({
        code: 'REFUND_LEDGER_MISMATCH',
        message: 'Đơn con không thuộc giao dịch hoàn.',
      });
    const ledger = await manager.findOne(SplitLedger, {
      where: { subOrderId: refund.subOrderId, coopId: subOrder.coopId },
      lock: { mode: 'pessimistic_write' },
    });
    if (
      !ledger ||
      ledger.escrowStatus !== EscrowStatus.REFUND_PENDING ||
      ledger.refundedAmount !== 0 ||
      (refund.reasonType === RefundReasonType.DISPUTE_PARTIAL_REFUND
        ? ledger.netCoopAmount - ledger.releasedAmount
        : ledger.grossAmount) !== refund.amount
    )
      throw new ConflictException({
        code: 'REFUND_LEDGER_MISMATCH',
        message: 'Sổ ký quỹ không khớp với phiếu chờ hoàn.',
      });
    // Bước 3: Ghi nhận tiền đã hoàn, đồng thời chuyển trạng thái đơn con đã giao sang RETURNED (Đã hoàn tiền)
    ledger.escrowStatus = EscrowStatus.REFUNDED;
    ledger.refundedAmount = refund.amount;
    await manager.save(SplitLedger, ledger);
    if (subOrder.orderStatus === SubOrderStatus.DELIVERED) {
      subOrder.orderStatus = SubOrderStatus.RETURNED;
      await manager.save(SubOrder, subOrder);
    }
    order.paymentStatus =
      completed + refund.amount === payment.amount
        ? OrderPaymentStatus.REFUNDED
        : OrderPaymentStatus.PARTIALLY_REFUNDED;
    await manager.save(Order, order);
  }
  refund.status = RefundStatus.COMPLETED;
  refund.refundRef = ref;
  if (note !== undefined) refund.adminNote = note.trim() || null;
  refund.processedBy = adminId;
  refund.processedAt = new Date();
  await manager.save(Refund, refund);
  refund.order = order;
  return refund;
}
