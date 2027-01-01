import { ImageIcon, LockIcon, Undo2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { CollectionSubmissionItem } from '../../../types/collection.types'
import { SUBMISSION_STATUS_META } from '../../../utils/collectionMeta'

interface SellerSubmittedProductRowProps {
  item: CollectionSubmissionItem
  isLive: boolean
  isEnded: boolean
  onWithdraw: (productId: string) => void
}

// Một thẻ sản phẩm đã đăng ký trong chiến dịch phía Seller kèm trạng thái duyệt & nút Rút
export function SellerSubmittedProductRow({
  item,
  isLive,
  isEnded,
  onWithdraw,
}: SellerSubmittedProductRowProps) {
  const meta = SUBMISSION_STATUS_META[item.status]
  const isActiveSub = item.status === 'PENDING' || item.status === 'APPROVED'
  const isWithdrawLocked = item.status === 'APPROVED' && isLive
  const canWithdraw = isActiveSub && !isEnded && !isWithdrawLocked

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/35 p-3">
      <div className="flex min-w-0 items-center gap-3">
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.productName}
            loading="lazy"
            className="size-11 shrink-0 rounded-lg object-cover"
          />
        ) : (
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <ImageIcon className="size-4" />
          </div>
        )}

        <div className="min-w-0">
          <p
            title={item.productName}
            className="truncate text-sm font-medium text-foreground"
          >
            {item.productName}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 font-medium',
                meta.textClass,
              )}
            >
              <span className={cn('size-1.5 rounded-full', meta.dotClass)} />
              <span>{meta.label}</span>
            </span>
            <span className="text-muted-foreground tabular-nums">
              · Tồn: {item.availableStock}
            </span>
          </div>
          {item.status === 'REJECTED' && item.rejectReason && (
            <p className="mt-1 line-clamp-2 text-[11px] text-destructive">
              Lý do: {item.rejectReason}
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {canWithdraw && (
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="rounded-lg"
            onClick={() => onWithdraw(item.productId)}
          >
            <Undo2Icon className="size-3.5" />
            <span>Rút</span>
          </Button>
        )}

        {isWithdrawLocked && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <LockIcon className="size-3.5" />
            <span>Đang chạy</span>
          </span>
        )}
      </div>
    </div>
  )
}

