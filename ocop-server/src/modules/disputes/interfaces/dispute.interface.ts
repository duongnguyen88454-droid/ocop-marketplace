import type {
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
  evidenceUrl: string;
  batchCode: string | null;
  status: DisputeStatus;
  decision: DisputeDecision | null;
  refundAmount: number | null;
  adminNote: string | null;
  resolvedBy: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  subOrder: DisputeSubOrderContext | null;
}
