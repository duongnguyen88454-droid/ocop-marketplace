import type {
  DisputeDecision,
  DisputeDetail,
  DisputeStatus,
} from '../types/dispute.types'

type EscrowStatus = NonNullable<DisputeDetail['financialSummary']>['escrowStatus']

export const DISPUTE_STATUS_META: Record<
  DisputeStatus,
  { label: string; className: string }
> = {
  OPEN: {
    label: 'Mới mở',
    className: 'bg-amber-50 text-amber-800',
  },
  UNDER_REVIEW: {
    label: 'Đang xem xét',
    className: 'bg-sky-50 text-sky-700',
  },
  RESOLVED: {
    label: 'Đã phân xử',
    className: 'bg-secondary text-primary',
  },
}

export const DISPUTE_DECISION_META: Record<
  DisputeDecision,
  { label: string; shortLabel: string; className: string }
> = {
  RELEASE: {
    label: 'Giải ngân 100% cho HTX',
    shortLabel: 'Giải ngân HTX',
    className: 'bg-secondary text-primary',
  },
  REFUND: {
    label: 'Hoàn tiền 100% cho người mua',
    shortLabel: 'Hoàn 100%',
    className: 'bg-rose-50 text-destructive',
  },
  PARTIAL_REFUND: {
    label: 'Hoàn tiền một phần',
    shortLabel: 'Hoàn 1 phần',
    className: 'bg-amber-50 text-amber-800',
  },
}

export const ESCROW_STATUS_META: Record<
  EscrowStatus,
  { label: string; description: string; className: string }
> = {
  HELD: {
    label: 'Đang tạm giữ Escrow',
    description: 'Tiền đơn hàng đang được sàn tạm giữ trong thời gian kiểm hàng.',
    className: 'bg-muted text-foreground',
  },
  FROZEN: {
    label: 'Ký quỹ đang đóng băng',
    description:
      'Tiền giải ngân đã tạm khóa cho tới khi Quản trị viên ra phán quyết cuối.',
    className: 'bg-amber-50 text-amber-900',
  },
  REFUND_PENDING: {
    label: 'Chờ chuyển hoàn tiền',
    description:
      'Phán quyết hoàn tiền đã chốt; Quản trị viên đang thực hiện chuyển trả.',
    className: 'bg-sky-50 text-sky-900',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    description: 'Khoản hoàn tiền đã được đối soát và chuyển trả thành công.',
    className: 'bg-rose-50 text-rose-900',
  },
  RELEASED: {
    label: 'Đã giải ngân cho HTX',
    description: 'Tiền đơn hàng đã được giải ngân sang ví khả dụng của HTX.',
    className: 'bg-secondary text-primary',
  },
}

export const DISPUTE_ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]
export const DISPUTE_MAX_IMAGES = 5

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
})

export function formatDisputeVnd(amount: number): string {
  return vndFormatter.format(amount)
}

export function getDisputeSubOrderTotal(
  subOrder: { subTotal: number; shippingFee: number } | null,
): number {
  if (!subOrder) return 0
  return subOrder.subTotal + subOrder.shippingFee
}
