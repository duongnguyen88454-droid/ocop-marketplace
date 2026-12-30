import { Loader2Icon, LockIcon, PackageIcon, Undo2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type {
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
} from '../../../types/collection.types'

const STATUS_META: Record<
  CollectionSubmissionStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: { label: 'Chờ Admin duyệt', badgeClass: 'bg-amber-500/15 text-amber-800' },
  APPROVED: { label: 'Đã duyệt tham gia', badgeClass: 'bg-primary/12 text-primary' },
  REJECTED: { label: 'Bị từ chối', badgeClass: 'bg-destructive/12 text-destructive' },
  WITHDRAWN: { label: 'Đã rút', badgeClass: 'bg-muted text-muted-foreground' },
}

interface SellerCollectionSubmittedListProps {
  submissions: CollectionSubmissionItem[]
  collectionStartDate: string
  withdrawingId: string | null
  onWithdraw: (productId: string) => void
}

// Danh sách sản phẩm HTX đã nộp vào chiến dịch + nút Rút sản phẩm (khóa tự rút nếu APPROVED & đã LIVE)
export function SellerCollectionSubmittedList({
  submissions,
  collectionStartDate,
  withdrawingId,
  onWithdraw,
}: SellerCollectionSubmittedListProps) {
  const isLiveStarted = new Date() >= new Date(collectionStartDate)

  if (submissions.length === 0) {
    return (
      <div className="rounded-xl bg-muted/35 p-5 text-center text-xs text-muted-foreground">
        HTX chưa đăng ký sản phẩm nào vào chiến dịch này.
      </div>
    )
  }

  const cards = submissions.map((item) => {
    const meta = STATUS_META[item.status]
    const isLocked = item.status === 'PENDING' || item.status === 'APPROVED'
    const canWithdraw =
      item.status === 'PENDING' ||
      (item.status === 'APPROVED' && !isLiveStarted)
    const isWithdrawing = withdrawingId === item.productId

    return (
      <div
        key={`${item.collectionId}-${item.productId}`}
        className="space-y-2 rounded-xl bg-muted/35 p-3.5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.productName}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <PackageIcon className="size-4" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">
                {item.productName}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    meta.badgeClass,
                  )}
                >
                  {meta.label}
                </span>
                {isLocked && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-amber-700">
                    <LockIcon className="size-3" />
                    <span>Đang khóa sửa SP</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {canWithdraw && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isWithdrawing}
              onClick={() => onWithdraw(item.productId)}
              className="shrink-0 text-xs"
            >
              {isWithdrawing ? (
                <Loader2Icon className="size-3.5 animate-spin" />
              ) : (
                <Undo2Icon className="size-3.5" />
              )}
              <span>Rút SP</span>
            </Button>
          )}
        </div>

        {item.status === 'REJECTED' && item.rejectReason && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
            <strong>Lý do từ chối:</strong> {item.rejectReason}
          </p>
        )}
      </div>
    )
  })

  return <div className="space-y-2.5">{cards}</div>
}

