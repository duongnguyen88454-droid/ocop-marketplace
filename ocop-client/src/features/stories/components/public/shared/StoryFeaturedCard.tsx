import { ArrowRightIcon, CalendarIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import type { PublicStorySummary } from '../../../types/story.types'

interface StoryFeaturedCardProps {
  story: PublicStorySummary
  variant: 'primary' | 'secondary'
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Thẻ bài nổi bật đầu trang (lấy cảm hứng từ BlogFeaturedCard: ảnh phủ đầy, lớp phủ gradient, hover zoom mượt)
export function StoryFeaturedCard({ story, variant }: StoryFeaturedCardProps) {
  const isPrimary = variant === 'primary'

  return (
    <Link
      to={`/stories/${story.slug}`}
      className={cn(
        'group relative flex h-[340px] w-full flex-col justify-between overflow-hidden rounded-2xl bg-muted p-5 shadow-xs sm:h-[380px] sm:p-6',
        isPrimary ? 'lg:col-span-8' : 'lg:col-span-4',
      )}
    >
      {story.coverImage && (
        <img
          src={story.coverImage}
          alt={story.title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {story.region && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
              {getRegionLabel(story.region)}
            </span>
          )}
          {story.provinceCode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-medium text-white">
              <MapPinIcon className="size-3" />
              {getProvinceDisplayName(story.provinceCode)}
            </span>
          )}
        </div>
      </div>

      <div className="relative z-10 space-y-2.5">
        <h2
          className={cn(
            'line-clamp-2 font-bold leading-snug text-white transition-colors group-hover:text-emerald-200',
            isPrimary ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-lg sm:text-xl',
          )}
        >
          {story.title}
        </h2>

        {isPrimary && story.seoDescription && (
          <p className="line-clamp-2 max-w-2xl text-sm text-white/85">
            {story.seoDescription}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-1 text-xs text-white/85">
          <div className="flex items-center gap-2 truncate">
            {story.cooperativeName && (
              <span className="truncate font-semibold text-white">
                {story.cooperativeName}
              </span>
            )}
            {story.publishedAt && (
              <span className="inline-flex shrink-0 items-center gap-1 text-white/75">
                <CalendarIcon className="size-3" />
                {formatDateVn(story.publishedAt)}
              </span>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-white transition-transform group-hover:translate-x-0.5">
            <span>Đọc ngay</span>
            <ArrowRightIcon className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

