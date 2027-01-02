import type {
  OrderPaymentStatus,
  ShippingMethod,
  SubOrderStatus,
} from '@/features/orders/types/order.types'

import type { BuyerOrderStatusFilter } from '../hooks/buyer/useBuyerOrders'

export const ORDER_STATUS_TABS: Array<{
  value: BuyerOrderStatusFilter
  label: string
}> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'RETURNED', label: 'Đã hoàn tiền' },
  { value: 'CANCELLED', label: 'Đã hủy' },
]

export const SUB_ORDER_STATUS_META: Record<
  SubOrderStatus,
  { label: string; dotClassName: string; textClassName: string }
> = {
  PENDING: {
    label: 'Chờ HTX xác nhận',
    dotClassName: 'bg-amber-500',
    textClassName: 'text-amber-700',
  },
  CONFIRMED: {
    label: 'HTX đã xác nhận',
    dotClassName: 'bg-sky-500',
    textClassName: 'text-sky-700',
  },
  SHIPPING: {
    label: 'Đang vận chuyển',
    dotClassName: 'bg-indigo-500',
    textClassName: 'text-indigo-700',
  },
  DELIVERED: {
    label: 'Đã giao hàng',
    dotClassName: 'bg-primary',
    textClassName: 'text-primary',
  },
  CANCELLED: {
    label: 'Đã hủy',
    dotClassName: 'bg-destructive',
    textClassName: 'text-destructive',
  },
  RETURNED: {
    label: 'Đã hoàn tiền',
    dotClassName: 'bg-amber-600',
    textClassName: 'text-amber-700',
  },
}

export const PAYMENT_STATUS_META: Record<
  OrderPaymentStatus,
  { label: string; textClassName: string }
> = {
  PAID: {
    label: 'Đã thanh toán',
    textClassName: 'text-primary',
  },
  UNPAID: {
    label: 'Chưa thanh toán',
    textClassName: 'text-amber-700',
  },
  PENDING: {
    label: 'Đang xử lý thanh toán',
    textClassName: 'text-sky-700',
  },
  FAILED: {
    label: 'Thanh toán thất bại',
    textClassName: 'text-destructive',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    textClassName: 'text-muted-foreground',
  },
  PARTIALLY_REFUNDED: {
    label: 'Hoàn tiền một phần',
    textClassName: 'text-muted-foreground',
  },
}

export const SHIPPING_METHOD_LABELS: Record<ShippingMethod, string> = {
  STANDARD_3PL: 'Giao 3PL tiêu chuẩn',
  LOCAL_EXPRESS: 'Giao nhanh nội vùng',
  CONSOLIDATED_ROUTE: 'Xe lạnh gom chuyến',
}

export function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

export function formatOrderDate(isoDate: string) {
  return new Date(isoDate).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatShortDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// Lấy trạng thái đại diện của đơn tổng dựa trên danh sách đơn con
export function getMasterOrderPrimaryStatus(
  statuses: SubOrderStatus[],
): SubOrderStatus {
  if (statuses.includes('SHIPPING')) return 'SHIPPING'
  if (statuses.includes('PENDING')) return 'PENDING'
  if (statuses.includes('CONFIRMED')) return 'CONFIRMED'
  if (statuses.includes('DELIVERED')) return 'DELIVERED'
  if (statuses.includes('RETURNED')) return 'RETURNED'
  return 'CANCELLED'
}

