import type { Dispute } from '../entities/dispute.entity.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';

/**
 * Hàm ánh xạ Entity `Dispute` sang `DisputeResponse` chuẩn API (ẩn thông tin nhạy cảm, ép tiền về số nguyên VNĐ).
 */
export function mapDisputeToResponse(dispute: Dispute): DisputeResponse {
  const subOrder = dispute.subOrder;

  return {
    id: dispute.id,
    subOrderId: dispute.subOrderId,
    buyerId: dispute.buyerId,
    reason: dispute.reason,
    evidenceUrl: dispute.evidenceUrl,
    batchCode: dispute.batchCode ?? null,
    status: dispute.status,
    decision: dispute.decision ?? null,
    refundAmount:
      dispute.refundAmount === null || dispute.refundAmount === undefined
        ? null
        : Math.round(Number(dispute.refundAmount)),
    adminNote: dispute.adminNote ?? null,
    resolvedBy: dispute.resolvedBy ?? null,
    resolvedAt: dispute.resolvedAt ?? null,
    createdAt: dispute.createdAt,
    updatedAt: dispute.updatedAt,
    subOrder: subOrder
      ? {
          id: subOrder.id,
          orderId: subOrder.orderId,
          orderCode: subOrder.order?.orderCode ?? null,
          coopId: subOrder.coopId,
          cooperativeName: subOrder.cooperative?.cooperativeName ?? null,
          subTotal: Math.round(Number(subOrder.subTotal)),
          shippingFee: Math.round(Number(subOrder.shippingFee)),
          orderStatus: subOrder.orderStatus,
        }
      : null,
  };
}
