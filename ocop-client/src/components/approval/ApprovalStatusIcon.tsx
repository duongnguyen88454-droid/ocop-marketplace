import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ClockIcon,
  MinusCircleIcon,
  XCircleIcon,
} from 'lucide-react'

export type ApprovalDisplayStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'

export interface ApprovalStatusIconProps {
  status: ApprovalDisplayStatus | null | undefined
  emptyLabel?: string
  className?: string
}

const STATUS_META: Record<
  ApprovalDisplayStatus,
  { label: string; colorClass: string }
> = {
  APPROVED: { label: 'Đã duyệt', colorClass: 'text-emerald-600' },
  PENDING: { label: 'Chờ duyệt', colorClass: 'text-amber-500' },
  REJECTED: { label: 'Bị từ chối', colorClass: 'text-destructive' },
  EXPIRED: { label: 'Hết hạn', colorClass: 'text-orange-500' },
}

// Icon trạng thái phê duyệt/chứng nhận dùng chung toàn dự án (kèm tooltip khi di chuột)
export function ApprovalStatusIcon({
  status,
  emptyLabel = 'Chưa có',
  className = 'size-5',
}: ApprovalStatusIconProps) {
  if (!status) {
    return (
      <span
        title={emptyLabel}
        aria-label={emptyLabel}
        className="inline-flex items-center justify-center text-muted-foreground"
      >
        <MinusCircleIcon className={className} />
      </span>
    )
  }

  const { label, colorClass } = STATUS_META[status]

  const iconNode =
    status === 'APPROVED' ? (
      <CheckCircle2Icon className={className} />
    ) : status === 'PENDING' ? (
      <ClockIcon className={className} />
    ) : status === 'REJECTED' ? (
      <XCircleIcon className={className} />
    ) : (
      <AlertTriangleIcon className={className} />
    )

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center ${colorClass}`}
    >
      {iconNode}
    </span>
  )
}

