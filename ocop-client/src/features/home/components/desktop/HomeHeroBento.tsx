import { HeroSliderCarousel } from '@/components/common'
import { Skeleton } from '@/components/ui/skeleton'
import { getRegionLabel } from '@/constants/vietnamProvinces'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'
import type { PublicStorySummary } from '@/features/stories/types/story.types'
import { cn } from '@/lib/utils'

import { useHomeHeroSlides } from '../../hooks/useHomeHeroSlides'
import { HomeHeroSpotlightCard } from './HomeHeroSpotlightCard'

interface HomeHeroBentoProps {
  liveCollections: PublicCollectionSummary[]
  stories: PublicStorySummary[]
  isLoadingSpotlights: boolean
}

interface DynamicSpotlightItem {
  id: string
  to: string
  badge: string
  title: string
  subtitle: string
  ctaLabel: string
  imageUrl: string | null
}

// Xây dựng tối đa 2 thẻ Spotlight 100% dữ liệu động từ Bộ sưu tập LIVE thứ 2 trở đi và Câu chuyện HTX đã duyệt
function buildDynamicSpotlights(
  liveCollections: PublicCollectionSummary[],
  stories: PublicStorySummary[],
): DynamicSpotlightItem[] {
  const items: DynamicSpotlightItem[] = []

  // Thẻ 1: ưu tiên Bộ sưu tập LIVE thứ 2 (tránh lặp bộ sưu tập đầu tiên đang ở Hero Slider)
  const secondaryCollection = liveCollections[1]
  if (secondaryCollection) {
    items.push({
      id: `col-${secondaryCollection.id}`,
      to: `/collections/${secondaryCollection.slug}`,
      badge: secondaryCollection.seasonTag,
      title: secondaryCollection.title,
      subtitle:
        secondaryCollection.description ??
        `${secondaryCollection.productCount} đặc sản OCOP đang mở bán.`,
      ctaLabel: 'Khám phá bộ sưu tập',
      imageUrl: secondaryCollection.bannerUrl,
    })
  }

  // Các vị trí còn lại lấy từ Câu chuyện HTX đã được Admin duyệt & xuất bản
  for (const story of stories) {
    if (items.length >= 2) break
    items.push({
      id: `story-${story.id}`,
      to: `/stories/${story.slug}`,
      badge: story.region ? getRegionLabel(story.region) : 'Câu chuyện HTX',
      title: story.title,
      subtitle:
        story.seoDescription ??
        story.cooperativeName ??
        'Câu chuyện vùng nguyên liệu Hợp tác xã OCOP.',
      ctaLabel: 'Đọc câu chuyện',
      imageUrl: story.coverImage,
    })
  }

  return items
}

// Khối Hero Bento 100% dữ liệu động do Admin quản lý (Bộ sưu tập mùa vụ + Câu chuyện HTX)
export function HomeHeroBento({
  liveCollections,
  stories,
  isLoadingSpotlights,
}: HomeHeroBentoProps) {
  const sliderItems = useHomeHeroSlides(liveCollections)
  const spotlights = buildDynamicSpotlights(liveCollections, stories)
  const showSideColumn = isLoadingSpotlights || spotlights.length > 0

  const spotlightCards = spotlights.map((item) => (
    <HomeHeroSpotlightCard
      key={item.id}
      to={item.to}
      badge={item.badge}
      title={item.title}
      subtitle={item.subtitle}
      ctaLabel={item.ctaLabel}
      imageUrl={item.imageUrl}
    />
  ))

  return (
    <section
      aria-label="Banner nổi bật OCOP"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      <div className={showSideColumn ? 'lg:col-span-8' : 'lg:col-span-12'}>
        <HeroSliderCarousel
          items={sliderItems}
          className="!h-[340px] rounded-2xl border-0 shadow-xs xl:!h-[400px]"
        />
      </div>

      {showSideColumn && (
        <div
          className={cn(
            'grid grid-cols-1 gap-3.5 lg:h-[340px] lg:col-span-4 lg:grid-cols-1 xl:h-[400px]',
            isLoadingSpotlights || spotlights.length >= 2
              ? 'sm:grid-cols-2 lg:grid-rows-2'
              : 'lg:grid-rows-1',
          )}
        >
          {isLoadingSpotlights ? (
            <>
              <Skeleton className="h-40 rounded-2xl lg:h-full" />
              <Skeleton className="h-40 rounded-2xl lg:h-full" />
            </>
          ) : (
            spotlightCards
          )}
        </div>
      )}
    </section>
  )
}
