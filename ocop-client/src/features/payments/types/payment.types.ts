import type { OrderPaymentStatus } from '@/features/orders/types/order.types'

export type PaymentMethod = 'VNPAY'

export type PaymentAttemptStatus =
  'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'OVERPAYMENT'

export interface CreateOrderPaymentPayload {
  method: PaymentMethod
}

export interface CreateOrderPaymentResponse {
  paymentId: string
  method: PaymentMethod
  amount: number
  paymentUrl: string
  expiresAt: string
}

export interface OrderPaymentAttemptSummary {
  id: string
  method: PaymentMethod
  txnRef: string
  status: PaymentAttemptStatus
  amount: number
  paymentUrl: string | null
  expiresAt: string
  paidAt: string | null
  createdAt: string
}

export interface OrderPaymentStatusResponse {
  orderId: string
  orderCode: string
  paymentStatus: OrderPaymentStatus
  paymentExpiresAt: string | null
  latestPayment: OrderPaymentAttemptSummary | null
}
