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

// Thẻ bài viết nổi bật cỡ lớn (cột trái 7 cột) — tối giản, bỏ pill và icon thừa
export function HomeFeaturedStoryCard({ story }: HomeFeaturedStoryCardProps) {
  const metaParts: string[] = []
  if (story.region) metaParts.push(getRegionLabel(story.region))
  if (story.provinceCode) {
    metaParts.push(getProvinceDisplayName(story.provinceCode))
  }
  if (story.publishedAt) metaParts.push(formatDateVn(story.publishedAt))

  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow duration-300 hover:shadow-md"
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
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2.5">
          {metaParts.length > 0 && (
            <p className="text-xs font-medium text-muted-foreground tabular-nums">
              {metaParts.join(' · ')}
            </p>
          )}

          <h3 className="line-clamp-2 text-xl leading-snug font-bold text-foreground transition-colors group-hover:text-primary sm:text-2xl">
            {story.title}
          </h3>

          {story.seoDescription && (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {story.seoDescription}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4 text-xs">
          <span className="truncate font-semibold text-foreground/80">
            {story.cooperativeName ?? 'OCOP 3 Miền'}
          </span>
          <span className="shrink-0 font-semibold text-primary group-hover:underline">
            Đọc câu chuyện
          </span>
        </div>
      </div>
    </Link>
  )
}
