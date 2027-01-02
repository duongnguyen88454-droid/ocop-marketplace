import { HeroSliderCarousel } from '@/components/common'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'

import { useHomeHeroSlides } from '../../hooks/useHomeHeroSlides'

interface HomeMobileHeroProps {
  liveCollections: PublicCollectionSummary[]
}

// Khối Hero Banner vuốt ngang tối ưu chiều cao cho màn hình Mobile
export function HomeMobileHero({ liveCollections }: HomeMobileHeroProps) {
  const sliderItems = useHomeHeroSlides(liveCollections)

  return (
    <section aria-label="Banner nổi bật OCOP">
      <HeroSliderCarousel
        items={sliderItems}
        className="!h-[195px] rounded-lg border border-border [&>button]:hidden"
      />
    </section>
  )
}
