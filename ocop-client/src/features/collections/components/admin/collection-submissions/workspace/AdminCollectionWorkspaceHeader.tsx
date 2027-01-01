import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import type {
  AdminCollectionItem,
  AdminCollectionWorkspaceTab,
} from '../../../../types/collection.types'
import {
  COLLECTION_STATUS_META,
  formatShortDateVn,
} from '../../../../utils/collectionMeta'
import { AdminWorkspaceModeTabs } from './AdminWorkspaceModeTabs'

interface AdminCollectionWorkspaceHeaderProps {
  collection: AdminCollectionItem
  workspaceTab: AdminCollectionWorkspaceTab
  pendingCount: number
  approvedCount: number
  onWorkspaceTabChange: (tab: AdminCollectionWorkspaceTab) => void
}

// Thanh tiêu đề tóm tắt bộ sưu tập & điều kiện xét duyệt của trang Kiểm duyệt / Thiết kế trang
export function AdminCollectionWorkspaceHeader({
  collection,
  workspaceTab,
  pendingCount,
  approvedCount,
  onWorkspaceTabChange,
}: AdminCollectionWorkspaceHeaderProps) {
  const statusMeta = COLLECTION_STATUS_META[collection.computedStatus]

  return (
    <header className="flex flex-col gap-3 border-b border-border/70 bg-card px-5 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link
              to="/admin/marketing/collections"
              className="inline-flex items-center gap-1 font-medium transition-colors hover:text-primary"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Bộ sưu tập dịp lễ</span>
            </Link>
            <span>·</span>
            <span className="rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              {collection.seasonTag}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 font-medium',
                statusMeta.textClass,
              )}
            >
              <span className={cn('size-2 rounded-full', statusMeta.dotClass)} />
              {statusMeta.label}
            </span>
          </div>

          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {collection.title}
          </h1>
        </div>

        <AdminWorkspaceModeTabs
          workspaceTab={workspaceTab}
          pendingCount={pendingCount}
          approvedCount={approvedCount}
          onChange={onWorkspaceTabChange}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span>
          <strong className="font-medium text-foreground">Đăng ký:</strong>{' '}
          {formatShortDateVn(collection.registrationStart)} –{' '}
          {formatShortDateVn(collection.registrationDeadline)}
        </span>
        <span>
          <strong className="font-medium text-foreground">Chạy sàn:</strong>{' '}
          {formatShortDateVn(collection.startDate)} –{' '}
          {formatShortDateVn(collection.endDate)}
        </span>
        {collection.minOcopStar !== null && (
          <span>
            <strong className="font-medium text-foreground">Tiêu chuẩn:</strong>{' '}
            OCOP tối thiểu {collection.minOcopStar} sao
          </span>
        )}
        {collection.minAvailableStock !== null && (
          <span>
            <strong className="font-medium text-foreground">
              Tồn tối thiểu:
            </strong>{' '}
            {collection.minAvailableStock}
          </span>
        )}
        <span>
          <strong className="font-medium text-foreground">Hạn mức:</strong> Tối
          đa {collection.maxProductsPerCoop} SP/HTX
        </span>
      </div>
    </header>
  )
}
