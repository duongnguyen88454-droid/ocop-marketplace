import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'
import type { PublicStorySummary } from '@/features/stories/types/story.types'

import { HomeCompactStoryCard } from './HomeCompactStoryCard'
import { HomeFeaturedStoryCard } from './HomeFeaturedStoryCard'

interface HomeStoriesShowcaseProps {
  stories: PublicStorySummary[]
  isLoading: boolean
}

// Khối Tạp chí Câu chuyện Đặc sản 3 Miền kiểu Editorial (nhận dữ liệu từ cha để tránh gọi trùng API)
export function HomeStoriesShowcase({
  stories,
  isLoading,
}: HomeStoriesShowcaseProps) {
  if (!isLoading && stories.length === 0) return null

  const [featuredStory, ...secondaryStories] = stories
  const secondaryCards = secondaryStories.map((story) => (
    <HomeCompactStoryCard key={story.id} story={story} />
  ))

  return (
    <section aria-label="Câu chuyện Đặc sản 3 Miền" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold tracking-wide text-primary uppercase">
            Tạp chí OCOP
          </span>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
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

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-[420px] rounded-2xl lg:col-span-7" />
          <div className="flex flex-col gap-4 lg:col-span-5">
            <Skeleton className="h-[202px] rounded-2xl" />
            <Skeleton className="h-[202px] rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {featuredStory && (
            <div
              className={
                secondaryCards.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
              }
            >
              <HomeFeaturedStoryCard story={featuredStory} />
            </div>
          )}

          {secondaryCards.length > 0 && (
            <div className="flex flex-col gap-4 lg:col-span-5">
              {secondaryCards}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
