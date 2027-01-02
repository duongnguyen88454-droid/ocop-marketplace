import type { SubOrderItemResponse } from '../../orders/interfaces/order.interface.js';
import type {
  EscrowStatus,
  RefundStatus,
  DisputeDecision,
  DisputeStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';

export interface DisputeSubOrderContext {
  id: string;
  orderId: string;
  orderCode: string | null;
  coopId: string;
  cooperativeName: string | null;
  subTotal: number;
  shippingFee: number;
  orderStatus: SubOrderStatus;
}

export interface DisputeResponse {
  id: string;
  subOrderId: string;
  buyerId: string;
  reason: string;
  evidenceImageUrls: string[];
  chatScreenshotUrls: string[];
  refundId: string | null;
  refundStatus: RefundStatus | null;
  batchCode: string | null;
  status: DisputeStatus;
  decision: DisputeDecision | null;
  refundAmount: number | null;
  adminNote: string | null;
  reviewedBy: string | null;
  reviewedAt: Date | null;
  resolvedBy: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  subOrder: DisputeSubOrderContext | null;
}

export interface OpenDisputeInput {
  reason: string;
  batchCode?: string;
  evidenceImageIds: string[];
  chatScreenshotIds: string[];
}

export interface DisputeDetailResponse extends DisputeResponse {
  items: SubOrderItemResponse[];
  financialSummary: {
    grossAmount: number;
    platformFee: number;
    netCoopAmount: number;
    escrowStatus: EscrowStatus;
    maxPartialRefundAmount: number;
  } | null;
}
