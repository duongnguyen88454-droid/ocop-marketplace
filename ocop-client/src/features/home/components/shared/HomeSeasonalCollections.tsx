import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'
import { cn } from '@/lib/utils'

interface HomeSeasonalCollectionsProps {
  collections: PublicCollectionSummary[]
  isLoading: boolean
}

function formatDateShort(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

// Dải Bộ sưu tập dịp lễ & Mùa vụ (góc bo gọn, bỏ pill & icon trang trí)
export function HomeSeasonalCollections({
  collections,
  isLoading,
}: HomeSeasonalCollectionsProps) {
  if (!isLoading && collections.length === 0) return null

  if (isLoading) {
    return (
      <section aria-label="Bộ sưu tập mùa vụ" className="space-y-4">
        <Skeleton className="h-7 w-64 rounded-md" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-56 w-full rounded-lg" />
        </div>
      </section>
    )
  }

  const visibleCollections = collections.slice(0, 2)
  const isSingle = visibleCollections.length === 1

  const cards = visibleCollections.map((col) => (
    <Link
      key={col.id}
      to={`/collections/${col.slug}`}
      className={cn(
        'group grid overflow-hidden rounded-lg border border-border bg-card transition-shadow duration-300 hover:shadow-md',
        isSingle
          ? 'grid-cols-1 md:grid-cols-12'
          : 'grid-cols-1 sm:grid-cols-12',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-muted',
          isSingle
            ? 'h-56 md:col-span-6 md:h-64'
            : 'h-48 sm:col-span-5 sm:h-full',
        )}
      >
        {col.bannerUrl ? (
          <img
            src={col.bannerUrl}
            alt={col.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-primary-light text-sm font-semibold text-primary">
            {col.seasonTag}
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-md bg-card/95 px-2.5 py-1 text-[11px] font-semibold text-primary">
          {col.seasonTag}
        </span>
      </div>

      <div
        className={cn(
          'flex flex-col justify-between gap-3 p-5',
          isSingle ? 'md:col-span-6 md:p-7' : 'sm:col-span-7',
        )}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
            <span>
              {formatDateShort(col.startDate)} – {formatDateShort(col.endDate)}
            </span>
            <span>·</span>
            <span className="font-semibold text-cta">
              {col.productCount} đặc sản OCOP
            </span>
          </div>

          <h3
            className={cn(
              'leading-snug font-bold text-foreground transition-colors group-hover:text-primary',
              isSingle ? 'text-xl sm:text-2xl' : 'line-clamp-2 text-lg',
            )}
          >
            {col.title}
          </h3>

          {col.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {col.description}
            </p>
          )}
        </div>

        <div className="pt-1">
          <span className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
            Khám phá bộ sưu tập
          </span>
        </div>
      </div>
    </Link>
  ))

  return (
    <section aria-label="Bộ sưu tập dịp lễ & Mùa vụ" className="space-y-4">
      <div className="border-b border-border pb-3">
        <p className="text-xs font-semibold tracking-wider text-cta uppercase">
          Sự kiện theo mùa
        </p>
        <h2 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Bộ sưu tập dịp lễ &amp; Mùa vụ đang mở bán
        </h2>
      </div>

      <div
        className={cn(
          'grid grid-cols-1 gap-4',
          !isSingle && 'lg:grid-cols-2',
        )}
      >
        {cards}
      </div>
    </section>
  )
}
