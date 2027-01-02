import { CalendarClockIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { HeroBannerBlockProps } from '../../../../types/collectionPageBuilder.types'
import {
  formatShortDateVn,
  getRemainingDaysCount,
} from '../../../../utils/collectionMeta'

interface HeroBannerBlockViewProps extends HeroBannerBlockProps {
  startDate?: string
  endDate?: string
}

// Block 1: Hero Banner sự kiện (dùng chung cho Puck Preview Admin & trang Buyer /collections/:slug)
export function HeroBannerBlock({
  title,
  subtitle,
  seasonBadge,
  bannerUrl,
  align,
  showCountdown,
  startDate,
  endDate,
}: HeroBannerBlockViewProps) {
  const isCentered = align === 'center'
  const remainingDays = endDate ? getRemainingDaysCount(endDate) : 0
  const dateRangeLabel =
    startDate && endDate
      ? `${formatShortDateVn(startDate)} – ${formatShortDateVn(endDate)}`
      : null

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-5 pb-3 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl bg-primary/95 text-primary-foreground shadow-sm">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div
          className={cn(
            'absolute inset-0',
            isCentered
              ? 'bg-gradient-to-b from-black/60 via-black/55 to-black/75'
              : 'bg-gradient-to-r from-black/80 via-black/60 to-black/25',
          )}
        />

        <div
          className={cn(
            'relative z-10 flex min-h-[260px] flex-col justify-center gap-3 px-6 py-10 sm:min-h-[300px] sm:px-10',
            isCentered ? 'items-center text-center' : 'items-start text-left',
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            {seasonBadge && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium tracking-wide text-white backdrop-blur-xs">
                {seasonBadge}
              </span>
            )}
            {showCountdown === 'yes' && remainingDays > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-medium text-amber-100 backdrop-blur-xs">
                <CalendarClockIcon className="size-3.5" />
                <span>Còn {remainingDays} ngày</span>
              </span>
            )}
          </div>

          <h1 className="max-w-2xl text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {title || 'Tiêu đề bộ sưu tập dịp lễ'}
          </h1>

          {subtitle && (
            <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {subtitle}
            </p>
          )}

          {dateRangeLabel && (
            <p className="pt-1 text-xs font-medium text-white/75">
              Thời gian diễn ra: {dateRangeLabel}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
