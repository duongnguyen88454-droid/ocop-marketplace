import { ArrowLeftIcon, CalendarIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import type { HtxCollectionItem } from '../../../types/collection.types'
import { COLLECTION_STATUS_META, formatShortDateVn } from '../../../utils/collectionMeta'

interface SellerCollectionSummaryHeaderProps {
  collection: HtxCollectionItem
  activeCount: number
}

// Phần đầu trang chi tiết chiến dịch bên Seller: tiêu đề, trạng thái, lịch trình và 3 tiêu chí chính
export function SellerCollectionSummaryHeader({
  collection,
  activeCount,
}: SellerCollectionSummaryHeaderProps) {
  const statusMeta = COLLECTION_STATUS_META[collection.computedStatus]

  return (
    <header className="space-y-4">
      <Link
        to="/seller/collections"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" />
        <span>Danh sách chiến dịch</span>
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
              {collection.seasonTag}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-medium',
                statusMeta.textClass,
              )}
            >
              <span className={cn('size-2 rounded-full', statusMeta.dotClass)} />
              <span>{statusMeta.label}</span>
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {collection.title}
          </h1>

          {collection.description && (
            <p className="text-sm text-muted-foreground">
              {collection.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <CalendarIcon className="size-4 text-sky-600" />
          <strong className="text-foreground">Đăng ký:</strong>
          {formatShortDateVn(collection.registrationStart)} –{' '}
          {formatShortDateVn(collection.registrationDeadline)}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <CalendarIcon className="size-4 text-primary" />
          <strong className="text-foreground">Chạy sàn:</strong>
          {formatShortDateVn(collection.startDate)} –{' '}
          {formatShortDateVn(collection.endDate)}
        </span>

        {collection.minOcopStar !== null && (
          <span>
            <strong className="text-foreground">Hạng OCOP:</strong> Từ{' '}
            {collection.minOcopStar} sao trở lên
          </span>
        )}

        <span>
          <strong className="text-foreground">Suất nộp:</strong> {activeCount}/
          {collection.maxProductsPerCoop} SP
        </span>

        {collection.minAvailableStock !== null && (
          <span>
            <strong className="text-foreground">Tồn tối thiểu:</strong>{' '}
            {collection.minAvailableStock}
          </span>
        )}
      </div>
    </header>
  )
}

