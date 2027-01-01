import type { Refund } from '../entities/refund.entity.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';

/**
 * Hàm ánh xạ Entity `Refund` sang `RefundResponse` chuẩn API Admin.
 */
export function mapRefundToResponse(refund: Refund): RefundResponse {
  return {
    id: refund.id,
    orderId: refund.orderId,
    orderCode: refund.order?.orderCode ?? null,
    subOrderId: refund.subOrderId ?? null,
    paymentId: refund.paymentId ?? null,
    buyerId: refund.buyerId,
    amount: Math.round(Number(refund.amount)),
    reasonType: refund.reasonType,
    status: refund.status,
    refundRef: refund.refundRef ?? null,
    adminNote: refund.adminNote ?? null,
    processedBy: refund.processedBy ?? null,
    processedAt: refund.processedAt ?? null,
    createdAt: refund.createdAt,
    updatedAt: refund.updatedAt,
  };
}
