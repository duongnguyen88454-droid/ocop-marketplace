import type { ColumnDef } from '@tanstack/react-table'
import { ImageIcon, StarIcon } from 'lucide-react'

import type { ResponsiveColumnMeta } from '@/components/data-table'
import { cn } from '@/lib/utils'

import { AdminCollectionRowActions } from '../components/admin/collection-list/AdminCollectionRowActions'
import type { AdminCollectionItem } from '../types/collection.types'
import { COLLECTION_STATUS_META, formatShortDateVn } from './collectionMeta'

interface BuildAdminCollectionColumnsParams {
  onEdit: (collection: AdminCollectionItem) => void
  onManageSubmissions: (collection: AdminCollectionItem) => void
  onCreateEmailCampaign: (collection: AdminCollectionItem) => void
  onPublishDraft: (collection: AdminCollectionItem) => void
  onToggleActive: (collection: AdminCollectionItem) => void
  onDeleteDraft: (collection: AdminCollectionItem) => void
}

// Cấu hình 4 cột bảng Danh sách Bộ sưu tập bên Admin (gọn, canh lề đồng đều)
export function buildAdminCollectionColumns({
  onEdit,
  onManageSubmissions,
  onCreateEmailCampaign,
  onPublishDraft,
  onToggleActive,
  onDeleteDraft,
}: BuildAdminCollectionColumnsParams): ColumnDef<AdminCollectionItem>[] {
  return [
    {
      id: 'collection',
      header: 'Bộ sưu tập',
      meta: {
        headerClassName: 'w-[38%] text-left',
        cellClassName: 'text-left @[48rem]:whitespace-normal',
        mobileLabel: 'Bộ sưu tập',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center gap-3">
            {item.bannerUrl ? (
              <img
                src={item.bannerUrl}
                alt={item.title}
                loading="lazy"
                className="h-11 w-18 shrink-0 rounded-lg object-cover ring-1 ring-border/40"
              />
            ) : (
              <div className="flex h-11 w-18 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
                <ImageIcon className="size-4" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-semibold text-foreground">
                {item.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                  {item.seasonTag}
                </span>
                {item.minOcopStar !== null && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#A6822A]">
                    <StarIcon className="size-3 fill-current" />
                    <span>≥ {item.minOcopStar}★</span>
                  </span>
                )}
                <span className="text-[11px]">
                  · {item.maxProductsPerCoop} SP/HTX
                </span>
              </div>
            </div>
          </div>
        )
      },
    },
    {
      id: 'schedule',
      header: 'Thời gian',
      meta: {
        headerClassName: 'w-[24%] text-left',
        cellClassName: 'text-left @[48rem]:whitespace-nowrap',
        mobileLabel: 'Thời gian',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="space-y-0.5 text-xs tabular-nums">
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">ĐK:</span>{' '}
              {formatShortDateVn(item.registrationStart)} –{' '}
              {formatShortDateVn(item.registrationDeadline)}
            </p>
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">Chạy:</span>{' '}
              {formatShortDateVn(item.startDate)} –{' '}
              {formatShortDateVn(item.endDate)}
            </p>
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Trạng thái',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const meta = COLLECTION_STATUS_META[row.original.computedStatus]
        return (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium',
              meta.textClass,
            )}
          >
            <span className={cn('size-2 rounded-full', meta.dotClass)} />
            <span>{meta.label}</span>
          </span>
        )
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[24%] text-right',
        cellClassName: '@[48rem]:text-right @[48rem]:whitespace-nowrap',
        mobileLabel: 'Thao tác',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <AdminCollectionRowActions
          collection={row.original}
          onEdit={onEdit}
          onManageSubmissions={onManageSubmissions}
          onCreateEmailCampaign={onCreateEmailCampaign}
          onPublishDraft={onPublishDraft}
          onToggleActive={onToggleActive}
          onDeleteDraft={onDeleteDraft}
        />
      ),
    },
  ]
}
