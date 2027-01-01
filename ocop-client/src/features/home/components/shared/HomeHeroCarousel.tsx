import { HeroSliderCarousel } from '@/components/common'

import { useHomeHeroSlides } from '../../hooks/useHomeHeroSlides'

// Khối Hero Banner dạng Hero Slider Carousel cho trang chủ
export function HomeHeroCarousel() {
  const sliderItems = useHomeHeroSlides()

  return (
    <section aria-label="Banner nổi bật OCOP">
      <HeroSliderCarousel items={sliderItems} className="!h-[300px]" />
    </section>
  )
}
