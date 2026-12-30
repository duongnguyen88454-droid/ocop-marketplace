import type { ColumnDef } from '@tanstack/react-table'
import {
  ClipboardCheckIcon,
  MegaphoneIcon,
  PencilIcon,
  PowerIcon,
} from 'lucide-react'
import { Link } from 'react-router'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { cn } from '@/lib/utils'

import type { AdminCollectionItem } from '../types/collection.types'
import {
  COLLECTION_SEASON_LABELS,
  COLLECTION_STATUS_META,
  formatShortDateVn,
} from './collectionMeta'

interface BuildAdminCollectionColumnsOptions {
  togglingId: string | null
  onToggleActive: (collection: AdminCollectionItem) => void
}

// Cấu hình 5 cột bảng Quản lý chiến dịch mùa vụ bên Admin
export function buildAdminCollectionColumns({
  togglingId,
  onToggleActive,
}: BuildAdminCollectionColumnsOptions): ColumnDef<AdminCollectionItem>[] {
  return [
    {
      id: 'title',
      header: 'Chiến dịch',
      meta: {
        headerClassName: 'w-[30%]',
        cellClassName: '@[48rem]:whitespace-normal',
        mobileLabel: 'Chiến dịch',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center gap-3">
            <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
              {item.bannerUrl ? (
                <img
                  src={item.bannerUrl}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <MegaphoneIcon className="size-4" />
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="line-clamp-1 text-sm font-medium text-foreground">
                {item.title}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="rounded-md bg-muted px-1.5 py-0.5 font-medium text-foreground/80">
                  {COLLECTION_SEASON_LABELS[item.seasonTag]}
                </span>
                <span className="truncate font-mono">/{item.slug}</span>
              </div>
            </div>
          </div>
        )
      },
    },
    {
      id: 'schedule',
      header: 'Lịch đăng ký & chạy',
      meta: {
        headerClassName: 'w-[22%]',
        cellClassName: '@[48rem]:whitespace-normal',
        mobileLabel: 'Lịch đăng ký & chạy',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="space-y-0.5 text-xs tabular-nums">
            <p className="text-muted-foreground">
              ĐK: {formatShortDateVn(item.registrationStart)} –{' '}
              {formatShortDateVn(item.registrationDeadline)}
            </p>
            <p className="font-medium text-foreground">
              Chạy: {formatShortDateVn(item.startDate)} –{' '}
              {formatShortDateVn(item.endDate)}
            </p>
          </div>
        )
      },
    },
    {
      id: 'criteria',
      header: 'Tiêu chí',
      meta: {
        headerClassName: 'w-[16%]',
        cellClassName: '@[48rem]:whitespace-normal',
        mobileLabel: 'Tiêu chí',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="space-y-0.5 text-xs text-muted-foreground tabular-nums">
            <p>Tối đa {item.maxProductsPerCoop} SP / HTX</p>
            <p>
              {item.minOcopStar ? `Từ ${item.minOcopStar}★ OCOP` : 'Mọi hạng sao'}
              {item.minAvailableStock ? ` • Tồn ≥ ${item.minAvailableStock}` : ''}
            </p>
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Trạng thái & SP',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-normal',
        mobileLabel: 'Trạng thái & SP',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        const meta = COLLECTION_STATUS_META[item.computedStatus]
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
            <span className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
              {item.pendingCount} chờ • {item.approvedCount} duyệt
            </span>
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[18%] text-center',
        cellClassName: '@[48rem]:text-center',
        mobileLabel: 'Thao tác',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        const isToggling = togglingId === item.id
        return (
          <div className="inline-flex flex-wrap items-center justify-end gap-1.5 @[48rem]:justify-center">
            <Link
              to={`/admin/collections/${item.id}/submissions`}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary/10 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <ClipboardCheckIcon className="size-3.5" />
              <span>Duyệt SP</span>
            </Link>

            <Link
              to={`/admin/collections/${item.id}/edit`}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-muted/75 px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              <PencilIcon className="size-3.5" />
              <span>Sửa</span>
            </Link>

            <button
              type="button"
              disabled={isToggling}
              title={item.isActive ? 'Tạm tắt chiến dịch' : 'Kích hoạt chiến dịch'}
              onClick={() => onToggleActive(item)}
              className={cn(
                'inline-flex size-8 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-50',
                item.isActive
                  ? 'bg-muted/75 text-muted-foreground hover:bg-destructive/10 hover:text-destructive'
                  : 'bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground',
              )}
            >
              <PowerIcon className="size-3.5" />
            </button>
          </div>
        )
      },
    },
  ]
}

