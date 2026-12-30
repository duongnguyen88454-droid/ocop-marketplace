import { ArrowRightIcon, CalendarIcon, PinIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface CooperativeStoryCardProps {
  story: PublicStorySummary
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Thẻ ngang hiển thị 1 câu chuyện thương hiệu trong tab "Câu chuyện của HTX"
export function CooperativeStoryCard({ story }: CooperativeStoryCardProps) {
  const publishedDate = formatDateVn(story.publishedAt)

  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group flex flex-col gap-4 overflow-hidden rounded-xl bg-card p-4 shadow-xs transition-shadow hover:shadow-md sm:flex-row"
    >
      <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-52">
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

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
          {story.pinOrder && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#A6822A]/12 px-2.5 py-0.5 font-semibold text-[#A6822A]">
              <PinIcon className="size-3" />
              <span>Nổi bật #{story.pinOrder}</span>
            </span>
          )}
          {publishedDate && (
            <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
              <CalendarIcon className="size-3" />
              {publishedDate}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
          {story.title}
        </h3>

        {story.seoDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {story.seoDescription}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-primary">
          <span>Đọc câu chuyện</span>
          <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

