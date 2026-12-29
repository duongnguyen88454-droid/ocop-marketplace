import { useEffect, useState } from 'react'
import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'
import { getPublicStories } from '@/features/stories/api/storiesApi'
import { StoryCard } from '@/features/stories/components/public/shared/StoryCard'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

// Khối giới thiệu 3 Câu chuyện Đặc sản 3 Miền nổi bật trên Trang chủ (nối API thật GET /api/v1/stories)
export function HomeStoriesShowcase() {
  const [stories, setStories] = useState<PublicStorySummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getPublicStories({ page: 1, limit: 3 })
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
  }, [])

  if (!isLoading && stories.length === 0) return null

  const skeletonCards = Array.from({ length: 3 }, (_, idx) => (
    <div
      key={`home-story-skeleton-${idx}`}
      className="overflow-hidden rounded-xl bg-card shadow-xs"
    >
      <Skeleton className="h-52 w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  ))

  const storyCards = stories.map((story) => (
    <StoryCard key={story.id} story={story} />
  ))

  return (
    <section aria-label="Câu chuyện Đặc sản 3 Miền" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            Tạp chí OCOP
          </span>
          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Câu chuyện Đặc sản 3 Miền
          </h2>
        </div>

        <Link
          to="/stories"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          <span>Xem tất cả</span>
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading ? skeletonCards : storyCards}
      </div>
    </section>
  )
}
