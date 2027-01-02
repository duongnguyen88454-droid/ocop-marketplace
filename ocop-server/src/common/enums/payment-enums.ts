/**
 * Tập hợp Enum chuẩn cho phân hệ Thanh toán Pay-First, Escrow 48h, ODR & Payout Tuần (Tuần 2).
 * Khớp 1-1 với các Postgres ENUM trong migration `20270101_01_week2_payment_escrow_odr_payout.sql`.
 */

export enum PaymentMethod {
  VNPAY = 'VNPAY',
}

/**
 * Trạng thái 1 lần thử thanh toán (`payments`).
 * Thống nhất dùng `OVERPAYMENT` cho cả thanh toán trùng lẫn tiền về muộn sau khi đơn quá hạn TTL 15 phút.
 */
export enum PaymentAttemptStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
  OVERPAYMENT = 'OVERPAYMENT',
}

export enum EscrowStatus {
  HELD = 'HELD',
  FROZEN = 'FROZEN',
  RELEASED = 'RELEASED',
  REFUND_PENDING = 'REFUND_PENDING',
  REFUNDED = 'REFUNDED',
}

export enum WalletBucket {
  ESCROW = 'ESCROW',
  AVAILABLE = 'AVAILABLE',
}

export enum WalletTransactionType {
  ESCROW_CREDIT = 'ESCROW_CREDIT',
  ESCROW_RELEASE = 'ESCROW_RELEASE',
  ESCROW_REFUND_DEDUCT = 'ESCROW_REFUND_DEDUCT',
  PAYOUT_HOLD = 'PAYOUT_HOLD',
  PAYOUT_REVERSAL = 'PAYOUT_REVERSAL',
}

export enum DisputeStatus {
  OPEN = 'OPEN',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
}

export enum DisputeDecision {
  RELEASE = 'RELEASE',
  REFUND = 'REFUND',
  PARTIAL_REFUND = 'PARTIAL_REFUND',
}

export enum RefundReasonType {
  HTX_REJECTED_AFTER_PAID = 'HTX_REJECTED_AFTER_PAID',
  HTX_CONFIRM_TIMEOUT = 'HTX_CONFIRM_TIMEOUT',
  BUYER_CANCELLED_BEFORE_CONFIRM = 'BUYER_CANCELLED_BEFORE_CONFIRM',
  DISPUTE_REFUND = 'DISPUTE_REFUND',
  DISPUTE_PARTIAL_REFUND = 'DISPUTE_PARTIAL_REFUND',
  OVERPAYMENT = 'OVERPAYMENT',
}

export enum RefundStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
}

export enum PayoutBatchStatus {
  PENDING_TRANSFER = 'PENDING_TRANSFER',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}
