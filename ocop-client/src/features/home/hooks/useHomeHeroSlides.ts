import { useMemo } from 'react'
import { useNavigate } from 'react-router'

import heroFallbackImage from '@/assets/images/background_website.jpeg'
import type { HeroSliderItem } from '@/components/common'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'
import { MOCK_HOME_HERO_SLIDES } from '@/mocks'

// Chuyển danh sách Bộ sưu tập LIVE + banner mặc định thành slide cho Hero Slider Carousel
export function useHomeHeroSlides(
  liveCollections: PublicCollectionSummary[],
): HeroSliderItem[] {
  const navigate = useNavigate()

  return useMemo<HeroSliderItem[]>(() => {
    const liveCollectionSlides: HeroSliderItem[] = liveCollections
      .filter((col) => col.showOnHero)
      .sort((a, b) => a.priority - b.priority)
      .map((col) => ({
        variant: 'interactive' as const,
        id: `collection-${col.id}`,
        title: col.title,
        subtitle: col.description ?? `Bộ sưu tập ${col.seasonTag}`,
        image: col.bannerUrl ?? heroFallbackImage,
        onAction: () => void navigate(`/collections/${col.slug}`),
      }))

    const defaultSlides: HeroSliderItem[] = MOCK_HOME_HERO_SLIDES.map(
      (slide) => ({
        variant: 'default' as const,
        id: slide.id,
        title: slide.title,
        subtitle: slide.subtitle,
        image: slide.image,
      }),
    )

    return [...liveCollectionSlides, ...defaultSlides]
  }, [liveCollections, navigate])
}
