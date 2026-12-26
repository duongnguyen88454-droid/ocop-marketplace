import { useMemo } from 'react'
import { useNavigate } from 'react-router'

import type { HeroSliderItem } from '@/components/ui/hero-slider-carousel'
import { MOCK_HOME_HERO_SLIDES } from '@/mocks'

// Hook cung cấp danh sách slide Hero Banner cho trang chủ (sau này nối API banner tại đây)
export function useHomeHeroSlides(): HeroSliderItem[] {
  const navigate = useNavigate()

  return useMemo<HeroSliderItem[]>(
    () =>
      MOCK_HOME_HERO_SLIDES.map((slide) => ({
        id: slide.id,
        title: slide.title,
        subtitle: slide.subtitle,
        image: slide.image,
        onAction: () => navigate(slide.to),
      })),
    [navigate],
  )
}
