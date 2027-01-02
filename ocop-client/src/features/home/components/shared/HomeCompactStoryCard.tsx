import { Link } from 'react-router'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface HomeCompactStoryCardProps {
  story: PublicStorySummary
}

// Thẻ bài viết ngang nhỏ gọn (cột phải 5 cột) — góc bo gọn, bỏ pill & icon thừa
export function HomeCompactStoryCard({ story }: HomeCompactStoryCardProps) {
  const metaParts: string[] = []
  if (story.region) metaParts.push(getRegionLabel(story.region))
  if (story.provinceCode) {
    metaParts.push(getProvinceDisplayName(story.provinceCode))
  }

  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group grid flex-1 grid-cols-1 overflow-hidden rounded-lg border border-border bg-card transition-shadow duration-300 hover:shadow-md sm:grid-cols-12"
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
          {metaParts.length > 0 && (
            <p className="text-[11px] font-medium text-muted-foreground">
              {metaParts.join(' · ')}
            </p>
          )}

          <h4 className="line-clamp-2 text-base leading-snug font-bold text-foreground transition-colors group-hover:text-primary">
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
          <span className="shrink-0 font-semibold text-primary group-hover:underline">
            Đọc tiếp
          </span>
        </div>
      </div>
    </Link>
  )
}
