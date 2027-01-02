import { ArrowRightIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface HomeCompactStoryCardProps {
  story: PublicStorySummary
}

// Thẻ bài viết ngang nhỏ gọn (cột phải 5 cột) cho bố cục Editorial Stories
export function HomeCompactStoryCard({ story }: HomeCompactStoryCardProps) {
  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group grid flex-1 grid-cols-1 overflow-hidden rounded-2xl bg-card shadow-xs transition-shadow duration-300 hover:shadow-md sm:grid-cols-12"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted sm:col-span-5 sm:aspect-auto">
        {story.coverImage ? (
          <img
            src={story.coverImage}
            alt={story.title}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-muted-foreground">
            Câu chuyện OCOP
          </div>
        )}
      </div>

      <div className="flex flex-col justify-between gap-2 p-4 sm:col-span-7">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            {story.region && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                {getRegionLabel(story.region)}
              </span>
            )}
            {story.provinceCode && (
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="size-3 text-primary" />
                {getProvinceDisplayName(story.provinceCode)}
              </span>
            )}
          </div>

          <h4 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {story.title}
          </h4>

          {story.seoDescription && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {story.seoDescription}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
          <span className="truncate text-muted-foreground">
            {story.cooperativeName ?? 'OCOP 3 Miền'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
            <span>Đọc tiếp</span>
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

