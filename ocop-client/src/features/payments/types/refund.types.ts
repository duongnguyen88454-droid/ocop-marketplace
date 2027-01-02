export type RefundReasonType =
  | 'HTX_REJECTED_AFTER_PAID'
  | 'HTX_CONFIRM_TIMEOUT'
  | 'BUYER_CANCELLED_BEFORE_CONFIRM'
  | 'DISPUTE_REFUND'
  | 'DISPUTE_PARTIAL_REFUND'
  | 'OVERPAYMENT'

export type RefundStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED'

export interface RefundItem {
  id: string
  orderId: string
  orderCode: string | null
  subOrderId: string | null
  paymentId: string
  buyerId: string
  amount: number
  reasonType: RefundReasonType
  status: RefundStatus
  refundRef: string | null
  adminNote: string | null
  processedBy: string | null
  processedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ListAdminRefundsParams {
  status?: RefundStatus
  reasonType?: RefundReasonType
  orderId?: string
  page?: number
  limit?: number
}

export interface AdminRefundsFilter {
  keyword: string
  status: RefundStatus | 'ALL'
  reasonType: RefundReasonType | 'ALL'
}

export interface CompleteRefundPayload {
  refundRef: string
  adminNote?: string
}

