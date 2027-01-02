import type { RefundReasonType, RefundStatus } from '../types/refund.types'

export const REFUND_STATUS_META: Record<
  RefundStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Chờ hoàn tiền',
    className: 'bg-amber-50 text-amber-800',
  },
  PROCESSING: {
    label: 'Đang xử lý',
    className: 'bg-sky-50 text-sky-800',
  },
  COMPLETED: {
    label: 'Đã hoàn tiền',
    className: 'bg-secondary text-primary',
  },
  REJECTED: {
    label: 'Từ chối',
    className: 'bg-rose-50 text-destructive',
  },
}

export const REFUND_REASON_LABELS: Record<RefundReasonType, string> = {
  HTX_REJECTED_AFTER_PAID: 'HTX từ chối sau thanh toán',
  HTX_CONFIRM_TIMEOUT: 'HTX quá hạn xác nhận 24h',
  BUYER_CANCELLED_BEFORE_CONFIRM: 'Người mua hủy trước khi HTX xác nhận',
  DISPUTE_REFUND: 'Hoàn 100% khiếu nại ODR',
  DISPUTE_PARTIAL_REFUND: 'Hoàn một phần khiếu nại ODR',
  OVERPAYMENT: 'Thanh toán trùng / muộn',
}

export const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
})

// Định dạng tiền VNĐ nguyên cho bảng hoàn tiền Admin
export function formatVnd(amount: number): string {
  return vndFormatter.format(amount)
}

