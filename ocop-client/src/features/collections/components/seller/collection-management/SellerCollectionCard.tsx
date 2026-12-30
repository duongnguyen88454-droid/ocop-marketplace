import { ArrowRightIcon, CalendarIcon, MegaphoneIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'

import type { HtxCollectionItem } from '../../../types/collection.types'
import {
  COLLECTION_SEASON_LABELS,
  COLLECTION_STATUS_META,
  formatShortDateVn,
} from '../../../utils/collectionMeta'

interface SellerCollectionCardProps {
  collection: HtxCollectionItem
}

// Thẻ 1 chiến dịch mùa vụ trong danh sách của HTX (bấm sang trang chi tiết để đăng ký/rút SP)
export function SellerCollectionCard({
  collection,
}: SellerCollectionCardProps) {
  const statusMeta = COLLECTION_STATUS_META[collection.computedStatus]
  const activeSubmittedCount = collection.mySubmissions.filter(
    (s) => s.status === 'PENDING' || s.status === 'APPROVED',
  ).length

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-muted/35 p-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center">
      <div className="aspect-[16/9] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-44">
        {collection.bannerUrl ? (
          <img
            src={collection.bannerUrl}
            alt={collection.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <MegaphoneIcon className="size-6" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-card px-2 py-0.5 font-medium text-foreground/80">
            {COLLECTION_SEASON_LABELS[collection.seasonTag]}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 font-semibold',
              statusMeta.textClass,
            )}
          >
            <span className={cn('size-2 rounded-full', statusMeta.dotClass)} />
            <span>{statusMeta.label}</span>
          </span>
        </div>

        <h3 className="line-clamp-1 text-base font-bold text-foreground">
          {collection.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="size-3.5" />
            Hạn ĐK: {formatShortDateVn(collection.registrationDeadline)}
          </span>
          <span>
            Chạy: {formatShortDateVn(collection.startDate)} –{' '}
            {formatShortDateVn(collection.endDate)}
          </span>
          <span>
            Đã nộp:{' '}
            <strong className="text-foreground">
              {activeSubmittedCount}/{collection.maxProductsPerCoop} SP
            </strong>
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center sm:justify-end">
        <Link
          to={`/seller/collections/${collection.id}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <span>
            {collection.computedStatus === 'OPEN'
              ? 'Đăng ký sản phẩm'
              : 'Xem chi tiết'}
          </span>
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}

