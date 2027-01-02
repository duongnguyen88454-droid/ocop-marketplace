import type { RefundStatus } from '@/features/payments/types/refund.types'
import type { SubOrderStatus, SubOrderItem } from '@/features/orders/types/order.types'

// Khớp 100% schema DisputeResponse & DTO trong ocop-server (dispute.interface.ts)
export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED'

export type DisputeDecision = 'RELEASE' | 'REFUND' | 'PARTIAL_REFUND'

export type DisputeRoleView = 'ADMIN' | 'SELLER' | 'BUYER'

export interface DisputeSubOrderContext {
  id: string
  orderId: string
  orderCode: string | null
  coopId: string
  cooperativeName: string | null
  subTotal: number
  shippingFee: number
  orderStatus: SubOrderStatus
}

export interface DisputeItem {
  id: string
  subOrderId: string
  buyerId: string
  reason: string
  evidenceImageUrls: string[]
  chatScreenshotUrls: string[]
  batchCode: string | null
  status: DisputeStatus
  decision: DisputeDecision | null
  refundAmount: number | null
  refundId: string | null
  refundStatus: RefundStatus | null
  adminNote: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  resolvedBy: string | null
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
  subOrder: DisputeSubOrderContext | null
}

export interface DisputesFilter {
  decision: DisputeDecision | 'ALL'
  status: DisputeStatus | 'ALL'
}

export interface OpenDisputePayload {
  reason: string
  evidenceImageUrls: string[]
  chatScreenshotUrls: string[]
  batchCode?: string
}

export interface ResolveDisputePayload {
  decision: DisputeDecision
  refundAmount?: number
  note: string
}

export interface DisputePage {
  items: DisputeItem[]
  page: number
  total: number
}

export interface DisputeDetail extends DisputeItem {
  items: SubOrderItem[]
  financialSummary: {
    grossAmount: number
    platformFee: number
    netCoopAmount: number
    escrowStatus: 'HELD' | 'FROZEN' | 'RELEASED' | 'REFUND_PENDING' | 'REFUNDED'
    maxPartialRefundAmount: number
  } | null
}
