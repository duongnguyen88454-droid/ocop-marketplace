import { useEffect, useState } from 'react'
import { ArrowRightIcon, BookOpenIcon, CalendarIcon, PinIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'
import { getPublicStories } from '@/features/stories/api/storiesApi'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

interface CooperativeStoryContentProps {
  coopId: string
  storySlug?: string | null
}

function formatDateVn(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('vi-VN')
}

// Khu vực hiển thị danh sách Câu chuyện thương hiệu của HTX (nối API GET /api/v1/stories?coopId=...)
export function CooperativeStoryContent({
  coopId,
  storySlug,
}: CooperativeStoryContentProps) {
  const [stories, setStories] = useState<PublicStorySummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!coopId) return
    let active = true
    setIsLoading(true)

    void getPublicStories({ coopId, page: 1, limit: 12 })
      .then((res) => {
        if (active) setStories(res.items)
      })
      .catch(() => {
        if (active) setStories([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [coopId])

  if (isLoading) {
    const skeletons = Array.from({ length: 2 }, (_, idx) => (
      <div
        key={`coop-story-skeleton-${idx}`}
        className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-xs sm:flex-row"
      >
        <Skeleton className="aspect-[16/10] w-full shrink-0 rounded-lg sm:w-52" />
        <div className="flex-1 space-y-2.5 py-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
    ))
    return <div className="space-y-4">{skeletons}</div>
  }

  if (stories.length === 0) {
    return (
      <article className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-card px-6 py-12 text-center shadow-xs">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BookOpenIcon className="size-6" />
        </div>

        <h3 className="mt-4 text-base font-semibold text-foreground">
          {storySlug
            ? 'Câu chuyện thương hiệu đang được biên tập'
            : 'Hợp tác xã chưa đăng tải câu chuyện thương hiệu'}
        </h3>

        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Thông tin chi tiết về vùng nguyên liệu, quy trình canh tác và hành
          trình đạt chứng nhận OCOP sẽ sớm được Hợp tác xã cập nhật tại đây.
        </p>
      </article>
    )
  }

  const storyCards = stories.map((story) => {
    const publishedDate = formatDateVn(story.publishedAt)
    return (
      <Link
        key={story.id}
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
  })

  return <div className="space-y-4">{storyCards}</div>
}
