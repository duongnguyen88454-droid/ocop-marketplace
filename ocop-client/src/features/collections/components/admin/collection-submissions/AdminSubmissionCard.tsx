import { useState } from 'react'
import {
  CheckCircle2Icon,
  Loader2Icon,
  PackageIcon,
  StarIcon,
  XCircleIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

import type {
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
} from '../../../types/collection.types'
import { formatShortDateVn } from '../../../utils/collectionMeta'

const SUBMISSION_STATUS_META: Record<
  CollectionSubmissionStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Chờ duyệt',
    badgeClass: 'bg-amber-500/15 text-amber-800',
  },
  APPROVED: {
    label: 'Đã duyệt',
    badgeClass: 'bg-primary/12 text-primary',
  },
  REJECTED: {
    label: 'Đã từ chối',
    badgeClass: 'bg-destructive/12 text-destructive',
  },
  WITHDRAWN: {
    label: 'HTX đã rút',
    badgeClass: 'bg-muted text-muted-foreground',
  },
}

interface AdminSubmissionCardProps {
  item: CollectionSubmissionItem
  isReviewing: boolean
  onApprove: (productId: string, sortOrder: number) => void
  onReject: (productId: string, reason: string) => void
}

// Thẻ 1 sản phẩm HTX nộp vào chiến dịch: cho chỉnh thứ tự, duyệt ngay hoặc mở ô nhập lý do từ chối inline (không Dialog)
export function AdminSubmissionCard({
  item,
  isReviewing,
  onApprove,
  onReject,
}: AdminSubmissionCardProps) {
  const [sortOrder, setSortOrder] = useState(String(item.sortOrder))
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState(item.rejectReason ?? '')

  const statusMeta = SUBMISSION_STATUS_META[item.status]
  const canReview = item.status === 'PENDING' || item.status === 'APPROVED'

  return (
    <div className="space-y-3 rounded-xl bg-muted/35 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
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
                <PackageIcon className="size-5" />
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-bold text-foreground">
                {item.productName}
              </h3>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                  statusMeta.badgeClass,
                )}
              >
                {statusMeta.label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">
                {item.cooperativeName}
              </span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#A6822A]">
                {item.ocopStar}
                <StarIcon className="size-3 fill-[#A6822A] text-[#A6822A]" />
              </span>
              <span className="tabular-nums">
                Tồn kho: <strong>{item.availableStock}</strong> (MOQ {item.moq})
              </span>
              <span className="tabular-nums">
                Nộp: {formatShortDateVn(item.submittedAt)}
              </span>
            </div>
          </div>
        </div>

        {canReview && (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Thứ tự:</span>
              <Input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-8 w-16 rounded-lg bg-card px-2 text-center text-xs tabular-nums"
              />
            </div>

            <Button
              type="button"
              size="sm"
              disabled={isReviewing}
              onClick={() =>
                onApprove(item.productId, Math.max(0, Number(sortOrder) || 0))
              }
            >
              {isReviewing ? (
                <Loader2Icon className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2Icon className="size-3.5" />
              )}
              <span>{item.status === 'APPROVED' ? 'Lưu thứ tự' : 'Duyệt'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isReviewing}
              onClick={() => setIsRejecting((prev) => !prev)}
              className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <XCircleIcon className="size-3.5" />
              <span>Từ chối</span>
            </Button>
          </div>
        )}
      </div>

      {item.status === 'REJECTED' && item.rejectReason && !isRejecting && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <strong>Lý do từ chối:</strong> {item.rejectReason}
        </p>
      )}

      {isRejecting && (
        <div className="space-y-2 rounded-xl bg-card p-3">
          <Textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            rows={2}
            placeholder="Nhập lý do từ chối sản phẩm để HTX biết..."
            className="rounded-lg text-xs"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRejecting(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isReviewing || !rejectReason.trim()}
              onClick={() => {
                onReject(item.productId, rejectReason)
                setIsRejecting(false)
              }}
            >
              Xác nhận từ chối
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

