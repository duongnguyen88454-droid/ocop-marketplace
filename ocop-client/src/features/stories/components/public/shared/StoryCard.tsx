import { ArrowRightIcon, CalendarIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'

import type { PublicStorySummary } from '../../../types/story.types'

interface StoryCardProps {
  story: PublicStorySummary
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Thẻ bài viết Story dùng chung cho lưới 3 cột trang /stories & tab Câu chuyện HTX
export function StoryCard({ story }: StoryCardProps) {
  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-xs transition-shadow hover:shadow-md"
    >
      <div className="relative h-52 w-full shrink-0 overflow-hidden bg-muted">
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

        {story.region && (
          <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-0.5 text-[11px] font-semibold text-primary shadow-xs">
            {getRegionLabel(story.region)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
          {story.provinceCode && (
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="size-3 text-primary" />
              {getProvinceDisplayName(story.provinceCode)}
            </span>
          )}
          {story.publishedAt && (
            <span className="ml-auto inline-flex items-center gap-1 tabular-nums">
              <CalendarIcon className="size-3" />
              {formatDateVn(story.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
          {story.title}
        </h3>

        {story.seoDescription && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {story.seoDescription}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/50 pt-3.5 text-xs">
          <span className="truncate font-medium text-foreground/80">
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

