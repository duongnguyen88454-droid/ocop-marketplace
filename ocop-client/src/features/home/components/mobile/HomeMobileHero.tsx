import { HeroSliderCarousel } from '@/components/ui/hero-slider-carousel'

import { useHomeHeroSlides } from '../../hooks/useHomeHeroSlides'

// Khối Hero Banner vuốt ngang tối ưu chiều cao cho màn hình Mobile (tái sử dụng HeroSliderCarousel)
export function HomeMobileHero() {
  const sliderItems = useHomeHeroSlides()

  return (
    <section aria-label="Banner nổi bật OCOP">
      <HeroSliderCarousel
        items={sliderItems}
        className="!h-[185px] rounded-xl border-0 shadow-xs [&>button]:hidden"
      />
    </section>
  )
}

