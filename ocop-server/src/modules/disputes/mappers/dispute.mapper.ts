import type { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import type { DisputeDetailResponse } from '../interfaces/dispute.interface.js';
import { toSubOrderItemResponse } from '../../orders/mappers/order.mapper.js';
import { imageUrl } from '../utils/dispute-images.js';
import type { Refund } from '../../payments/entities/refund.entity.js';
import type { Dispute } from '../entities/dispute.entity.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';

/**
 * Hàm ánh xạ Entity `Dispute` sang `DisputeResponse` chuẩn API (ẩn thông tin nhạy cảm, ép tiền về số nguyên VNĐ).
 */
export function mapDisputeToResponse(
  dispute: Dispute,
  refund?: Pick<Refund, 'id' | 'status'> | null,
): DisputeResponse {
  const subOrder = dispute.subOrder;

  return {
    id: dispute.id,
    subOrderId: dispute.subOrderId,
    buyerId: dispute.buyerId,
    reason: dispute.reason,
    evidenceImageUrls: dispute.evidenceImageIds.map((id) => imageUrl(id)),
    chatScreenshotUrls: dispute.chatScreenshotIds.map((id) => imageUrl(id)),
    refundId: refund?.id ?? null,
    refundStatus: refund?.status ?? null,
    batchCode: dispute.batchCode ?? null,
    status: dispute.status,
    decision: dispute.decision ?? null,
    refundAmount:
      dispute.refundAmount === null || dispute.refundAmount === undefined
        ? null
        : Math.round(Number(dispute.refundAmount)),
    adminNote: dispute.adminNote ?? null,
    reviewedBy: dispute.reviewedBy,
    reviewedAt: dispute.reviewedAt,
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

// Chi tiết sản phẩm theo lô FEFO. Chỉ Admin được xem phân bổ phí nội bộ.
export function mapDisputeDetail(
  dispute: Dispute,
  refund: Pick<Refund, 'id' | 'status'> | null,
  ledger: SplitLedger | null,
): DisputeDetailResponse {
  return {
    ...mapDisputeToResponse(dispute, refund),
    items: (dispute.subOrder?.items ?? []).map(toSubOrderItemResponse),
    financialSummary: ledger
      ? {
          grossAmount: ledger.grossAmount,
          platformFee: ledger.platformFee,
          netCoopAmount: ledger.netCoopAmount,
          escrowStatus: ledger.escrowStatus,
          maxPartialRefundAmount:
            ledger.escrowStatus === 'FROZEN' ? ledger.netCoopAmount : 0,
        }
      : null,
  };
}
