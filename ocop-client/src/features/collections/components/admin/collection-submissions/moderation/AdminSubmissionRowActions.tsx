import { EyeIcon, Trash2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import { SUBMISSION_STATUS_META } from '../../../../utils/collectionMeta'

interface AdminSubmissionRowActionsProps {
  item: AdminSubmissionProductItem
  isReadOnly: boolean
  onPreview: (item: AdminSubmissionProductItem) => void
  onRequestReject: (item: AdminSubmissionProductItem) => void
}

// Cụm nút thao tác trên từng dòng sản phẩm (chỉ duyệt/từ chối bên trong Dialog xem chi tiết)
export function AdminSubmissionRowActions({
  item,
  isReadOnly,
  onPreview,
  onRequestReject,
}: AdminSubmissionRowActionsProps) {
  const statusMeta = SUBMISSION_STATUS_META[item.status]
  const isPendingReview = !isReadOnly && item.status === 'PENDING'

  return (
    <div className="flex shrink-0 items-center justify-end gap-2">
      <Button
        size="sm"
        variant={isPendingReview ? 'outline' : 'ghost'}
        className={
          isPendingReview
            ? 'h-8 gap-1.5 whitespace-nowrap'
            : 'h-8 gap-1 whitespace-nowrap text-muted-foreground hover:text-foreground'
        }
        onClick={() => onPreview(item)}
      >
        <EyeIcon className="size-3.5" />
        <span>{isPendingReview ? 'Xem & Duyệt' : 'Xem'}</span>
      </Button>

      {!isReadOnly && item.status === 'APPROVED' && (
        <Button
          size="sm"
          variant="ghost"
          className="h-8 gap-1 whitespace-nowrap text-muted-foreground hover:text-destructive"
          onClick={() => onRequestReject(item)}
        >
          <Trash2Icon className="size-3.5" />
          <span>Gỡ</span>
        </Button>
      )}

      {(isReadOnly ||
        item.status === 'REJECTED' ||
        item.status === 'WITHDRAWN') && (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}
        >
          <span className={`size-1.5 rounded-full ${statusMeta.dotClass}`} />
          {item.status === 'WITHDRAWN'
            ? 'HTX đã rút · Không duyệt lại'
            : statusMeta.label}
        </span>
      )}
    </div>
  )
}
