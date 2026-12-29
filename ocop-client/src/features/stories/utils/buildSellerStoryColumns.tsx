import type { ColumnDef } from '@tanstack/react-table'
import { BookOpenTextIcon, PenLineIcon, PinIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { cn } from '@/lib/utils'

import type { ManageStoryItem, StoryStatus } from '../types/story.types'

const STATUS_META: Record<
  StoryStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  DRAFT: {
    label: 'Bản nháp',
    dotClass: 'bg-muted-foreground/60',
    textClass: 'text-muted-foreground',
  },
  PENDING: {
    label: 'Chờ duyệt',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  PUBLISHED: {
    label: 'Đang hiển thị',
    dotClass: 'bg-primary',
    textClass: 'text-primary',
  },
  REJECTED: {
    label: 'Cần chỉnh sửa',
    dotClass: 'bg-destructive',
    textClass: 'text-destructive',
  },
  ARCHIVED: {
    label: 'Đã lưu trữ',
    dotClass: 'bg-muted-foreground/50',
    textClass: 'text-muted-foreground',
  },
}

function formatDateVn(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('vi-VN')
}

interface BuildSellerStoryColumnsParams {
  onTogglePin: (story: ManageStoryItem) => void
}

// Cấu hình 5 cột chuẩn ResponsiveDataTable cho trang Quản lý Câu chuyện HTX
export function buildSellerStoryColumns({
  onTogglePin,
}: BuildSellerStoryColumnsParams): ColumnDef<ManageStoryItem>[] {
  return [
    {
      id: 'title',
      header: 'Câu chuyện',
      meta: {
        headerClassName: 'w-[40%]',
        cellClassName: '@[48rem]:whitespace-normal',
        mobileLabel: 'Câu chuyện',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const story = row.original
        return (
          <div className="flex items-center gap-3">
            <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
              {story.coverImage ? (
                <img
                  src={story.coverImage}
                  alt={story.title}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <BookOpenTextIcon className="size-4" />
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="line-clamp-1 text-sm font-medium text-foreground">
                {story.title}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                {(story.pinOrder !== null || story.isPinned) && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#A6822A]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#A6822A]">
                    <PinIcon className="size-2.5" />
                    {story.pinOrder ? `Ghim #${story.pinOrder}` : 'Ghim chính'}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      },
    },
    {
      id: 'products',
      header: 'Sản phẩm gắn',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: '@[48rem]:text-center',
        mobileLabel: 'Sản phẩm gắn',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-sm text-foreground tabular-nums">
          {row.original.productIds.length} SP
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[18%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-normal',
        mobileLabel: 'Trạng thái',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const story = row.original
        const meta = STATUS_META[story.status]
        return (
          <div className="inline-flex flex-col items-end @[48rem]:items-center">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium',
                meta.textClass,
              )}
            >
              <span className={cn('size-2 rounded-full', meta.dotClass)} />
              <span>{meta.label}</span>
            </span>
            {story.hasPendingEdit && (
              <span className="mt-0.5 text-[11px] text-amber-700">
                Có bản sửa chờ duyệt
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: 'updatedAt',
      header: 'Cập nhật',
      meta: {
        headerClassName: 'w-[12%] text-center',
        cellClassName: '@[48rem]:text-center',
        mobileLabel: 'Cập nhật',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatDateVn(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[16%] text-center',
        cellClassName: '@[48rem]:text-center',
        mobileLabel: 'Thao tác',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const story = row.original
        const canPin = story.status === 'PUBLISHED'
        return (
          <div className="flex items-center justify-end gap-1.5 @[48rem]:justify-center">
            <button
              type="button"
              disabled={!canPin}
              onClick={() => canPin && onTogglePin(story)}
              title={
                canPin
                  ? story.isPinned
                    ? 'Bỏ ghim câu chuyện này'
                    : 'Ghim câu chuyện lên đầu gian hàng'
                  : 'Chỉ có thể ghim bài viết đang hiển thị'
              }
              className={cn(
                'inline-flex h-8 min-w-[78px] items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors',
                !canPin
                  ? 'cursor-not-allowed border-border/50 bg-muted/40 text-muted-foreground/50'
                  : story.isPinned
                    ? 'cursor-pointer border-[#A6822A]/40 bg-[#A6822A]/12 text-[#A6822A] hover:bg-[#A6822A]/20'
                    : 'cursor-pointer border-border bg-card text-foreground hover:border-primary/40 hover:text-primary',
              )}
            >
              <PinIcon className="size-3" />
              <span>{story.isPinned && canPin ? 'Bỏ ghim' : 'Ghim'}</span>
            </button>

            <Link
              to={`/seller/stories/${story.id}/edit`}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-muted/75 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <PenLineIcon className="size-3.5" />
              <span>Sửa</span>
            </Link>
          </div>
        )
      },
    },
  ]
}

