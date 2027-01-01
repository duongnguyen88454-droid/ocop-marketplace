import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

import tempImage from '@/assets/images/tempImage.png'
import type { HeroSliderItem } from '@/components/common'
import { getPublicCollections } from '@/features/collections/api/collectionsApi'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'
import { MOCK_HOME_HERO_SLIDES } from '@/mocks'

// Hook cung cấp danh sách slide Hero Banner trang chủ:
// - Bộ sưu tập LIVE từ API thật (có showOnHero = true) -> banner tương tác (`interactive`, nhấn chuyển tới /collections/:slug)
// - Banner mặc định trang chủ -> banner tĩnh (`default`, chỉ hiển thị, không nhấn chuyển trang)
export function useHomeHeroSlides(): HeroSliderItem[] {
  const navigate = useNavigate()
  const [liveCollections, setLiveCollections] = useState<
    PublicCollectionSummary[]
  >([])

  useEffect(() => {
    let cancelled = false
    getPublicCollections()
      .then((items) => {
        if (!cancelled) setLiveCollections(items)
      })
      .catch(() => {
        // Giữ nguyên các banner mặc định nếu không tải được bộ sưu tập công khai
      })
    return () => {
      cancelled = true
    }
  }, [])

  return useMemo<HeroSliderItem[]>(() => {
    const liveCollectionSlides: HeroSliderItem[] = liveCollections
      .filter((col) => col.showOnHero)
      .sort((a, b) => a.priority - b.priority)
      .map((col) => ({
        variant: 'interactive' as const,
        id: `collection-${col.id}`,
        title: col.title,
        subtitle: col.description ?? `Bộ sưu tập ${col.seasonTag}`,
        image: col.bannerUrl ?? tempImage,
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
