import { ArrowRightIcon, CalendarIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface HomeFeaturedStoryCardProps {
  story: PublicStorySummary
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('vi-VN')
}

// Thẻ bài viết nổi bật cỡ lớn (cột trái 7 cột) theo bố cục Editorial Blog Grid
export function HomeFeaturedStoryCard({ story }: HomeFeaturedStoryCardProps) {
  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-xs transition-shadow duration-300 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {story.coverImage ? (
          <img
            src={story.coverImage}
            alt={story.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            Câu chuyện OCOP
          </div>
        )}

        {story.region && (
          <span className="absolute top-4 left-4 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-primary shadow-xs">
            {getRegionLabel(story.region)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {story.provinceCode && (
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="size-3.5 text-primary" />
                {getProvinceDisplayName(story.provinceCode)}
              </span>
            )}
            {story.publishedAt && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <CalendarIcon className="size-3.5" />
                {formatDateVn(story.publishedAt)}
              </span>
            )}
          </div>

          <h3 className="line-clamp-2 text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-2xl">
            {story.title}
          </h3>

          {story.seoDescription && (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {story.seoDescription}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-4 text-xs">
          <span className="truncate font-semibold text-foreground/80">
            {story.cooperativeName ?? 'OCOP 3 Miền'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
            <span>Đọc câu chuyện</span>
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

