import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import { formatShortDateVn } from '../../../../utils/collectionMeta'
import { AdminSubmissionRowActions } from './AdminSubmissionRowActions'

interface AdminSubmissionRowProps {
  item: AdminSubmissionProductItem
  isReadOnly: boolean
  onPreview: (item: AdminSubmissionProductItem) => void
  onRequestReject: (item: AdminSubmissionProductItem) => void
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Một dòng sản phẩm HTX nộp trong Tab Kiểm duyệt (ảnh, tên 1 dòng truncate, HTX, thông số & lý do từ chối)
export function AdminSubmissionRow({
  item,
  isReadOnly,
  onPreview,
  onRequestReject,
}: AdminSubmissionRowProps) {
  const isSpotlightRank = item.status === 'APPROVED' && item.sortOrder < 3

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted/35 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <button
          type="button"
          onClick={() => onPreview(item)}
          className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted transition-opacity hover:opacity-85"
          aria-label={`Xem chi tiết ${item.productName}`}
        >
          {item.thumbnailUrl ? (
            <img
              src={item.thumbnailUrl}
              alt={item.productName}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-sm font-semibold text-muted-foreground/50">
              {item.productName[0]}
            </div>
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            {item.status === 'APPROVED' && (
              <span
                className={
                  isSpotlightRank
                    ? 'shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary tabular-nums'
                    : 'shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums'
                }
              >
                #{item.sortOrder + 1}
                {isSpotlightRank ? ' Tiêu điểm' : ''}
              </span>
            )}
            <button
              type="button"
              title={item.productName}
              onClick={() => onPreview(item)}
              className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              {item.productName}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">
              {item.cooperativeName}
            </span>
            <span>·</span>
            <span>OCOP {item.ocopStar} sao</span>
            <span>·</span>
            <span className="font-medium text-primary tabular-nums">
              {formatPriceVnd(item.wholesalePrice)}
            </span>
            <span>·</span>
            <span className="tabular-nums">Tồn: {item.availableStock}</span>
            <span>·</span>
            <span className="tabular-nums">MOQ: {item.moq}</span>
            <span>·</span>
            <span>Nộp {formatShortDateVn(item.submittedAt)}</span>
          </div>

          {item.status === 'REJECTED' && item.rejectReason && (
            <p className="text-xs text-destructive">
              Lý do: {item.rejectReason}
            </p>
          )}
        </div>
      </div>

      <AdminSubmissionRowActions
        item={item}
        isReadOnly={isReadOnly}
        onPreview={onPreview}
        onRequestReject={onRequestReject}
      />
    </div>
  )
}
