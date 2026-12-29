import type { ColumnDef } from '@tanstack/react-table'
import { BookOpenTextIcon, EyeIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { getRegionLabel } from '@/constants/vietnamProvinces'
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

// Cấu hình 5 cột bảng Kiểm duyệt Câu chuyện HTX bên Admin
export function buildAdminStoryColumns(): ColumnDef<ManageStoryItem>[] {
  return [
    {
      id: 'title',
      header: 'Câu chuyện',
      meta: {
        headerClassName: 'w-[36%]',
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
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                /{story.slug}
              </p>
            </div>
          </div>
        )
      },
    },
    {
      id: 'cooperative',
      header: 'Hợp tác xã',
      meta: {
        headerClassName: 'w-[22%]',
        cellClassName: '@[48rem]:whitespace-normal',
        mobileLabel: 'Hợp tác xã',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const story = row.original
        return (
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-medium text-foreground">
              {story.cooperativeName ?? 'Sàn OCOP'}
            </p>
            {story.region && (
              <p className="text-xs text-muted-foreground">
                {getRegionLabel(story.region)}
              </p>
            )}
          </div>
        )
      },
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
              <span className="mt-0.5 text-[11px] font-medium text-amber-700">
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
        headerClassName: 'w-[11%] text-center',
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
        headerClassName: 'w-[13%] text-center',
        cellClassName: '@[48rem]:text-center',
        mobileLabel: 'Thao tác',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const story = row.original
        const needsReview =
          story.status === 'PENDING' || story.hasPendingEdit
        return (
          <Link
            to={`/admin/stories/${story.id}/edit`}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors',
              needsReview
                ? 'bg-primary text-primary-foreground hover:bg-primary-hover'
                : 'bg-muted/75 text-foreground hover:bg-muted',
            )}
          >
            <EyeIcon className="size-3.5" />
            <span>{needsReview ? 'Duyệt bài' : 'Xem & Sửa'}</span>
          </Link>
        )
      },
    },
  ]
}

