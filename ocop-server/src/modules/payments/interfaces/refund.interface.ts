import type {
  RefundReasonType,
  RefundStatus,
} from '../../../common/enums/index.js';

export interface RefundResponse {
  id: string;
  orderId: string;
  orderCode: string | null;
  subOrderId: string | null;
  paymentId: string | null;
  buyerId: string;
  amount: number;
  reasonType: RefundReasonType;
  status: RefundStatus;
  refundRef: string | null;
  adminNote: string | null;
  processedBy: string | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
