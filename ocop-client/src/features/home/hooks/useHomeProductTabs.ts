import { useEffect, useMemo, useState } from 'react'

import { useAppSelector } from '@/app/store/hooks'
import {
  getProvinceRegion,
  VIETNAM_REGION_OPTIONS,
} from '@/constants/vietnamProvinces'
import { selectCurrentUser } from '@/features/auth'
import { getPublicProducts } from '@/features/products/api/publicProductsApi'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type { RelatedProduct, RelatedProductTab } from '@/types'
import { getRecommendationSignals, scoreProductsForUser } from '@/utils'

function mapCardToRelatedProduct(card: PublicProductCard): RelatedProduct {
  return {
    id: card.id,
    title: card.name,
    price: card.minUnitPrice,
    weightKg: card.weightKg,
    rating: card.ratingAvg,
    reviews: card.soldCount,
    image: card.thumbnailUrl ?? undefined,
    badge: `OCOP ${card.ocopStar} sao`,
    provinceCode: card.provinceCode,
    moq: card.moq,
    cooperativeName: card.cooperativeName,
    to: `/products/${card.id}`,
  }
}

// Ưu tiên đưa sản phẩm chưa xuất hiện ở khối trên lên đầu để tránh lặp nhàm chán giữa các dải
function prioritizeFreshItems<T extends { id: string }>(
  items: T[],
  excludeIds: ReadonlySet<string>,
  limit: number,
): T[] {
  const fresh = items.filter((item) => !excludeIds.has(item.id))
  if (fresh.length >= limit) return fresh.slice(0, limit)
  const fallback = items.filter((item) => excludeIds.has(item.id))
  return [...fresh, ...fallback].slice(0, limit)
}

interface UseHomeProductTabsResult {
  hotProducts: RelatedProduct[]
  tabs: RelatedProductTab[]
  recommendedTabs: RelatedProductTab[]
  recommendedProducts: RelatedProduct[]
  isPersonalized: boolean
  recommendationSubtitle: string
  regionTabs: RelatedProductTab[]
  topRatedTabs: RelatedProductTab[]
  topRatedProducts: RelatedProduct[]
  isLoading: boolean
}

// Hook lấy sản phẩm trang chủ, khử trùng lặp giữa các khối và tính "Gợi ý dành riêng cho bạn"
export function useHomeProductTabs(): UseHomeProductTabsResult {
  const user = useAppSelector(selectCurrentUser)
  const userId = user?.id ?? null

  const [rawCards, setRawCards] = useState<PublicProductCard[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getPublicProducts({ sortBy: 'best_selling', page: 1, limit: 36 })
      .then((res) => {
        if (!active) return
        setRawCards(res.items)
      })
      .catch(() => {
        if (active) setRawCards([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return useMemo<UseHomeProductTabsResult>(() => {
    const products = rawCards.map(mapCardToRelatedProduct)
    const hotProducts = products.slice(0, 3)
    const hotIds = new Set(hotProducts.map((item) => item.id))

    const signals = getRecommendationSignals(userId)
    const scored = scoreProductsForUser(rawCards, signals)
    const scoredMapped = scored.items.map(mapCardToRelatedProduct)
    const recommendedProducts = scored.isPersonalized
      ? scoredMapped.slice(0, 8)
      : prioritizeFreshItems(scoredMapped, hotIds, 8)

    const recommendationSubtitle = scored.isPersonalized
      ? scored.topRegionLabel
        ? `Cá nhân hóa theo các đặc sản ${scored.topRegionLabel} và sản phẩm bạn vừa xem hoặc thêm vào giỏ.`
        : 'Cá nhân hóa dựa trên các đặc sản OCOP bạn vừa xem và quan tâm gần đây.'
      : 'Tuyển chọn đặc sản OCOP tiêu biểu trên sàn — xem thêm sản phẩm để gợi ý tự động phù hợp hơn.'

    const regionTabs: RelatedProductTab[] = [
      {
        id: 'all-regions',
        label: 'Cả 3 Miền',
        products: prioritizeFreshItems(products, hotIds, 12),
      },
      ...VIETNAM_REGION_OPTIONS.map((region) => ({
        id: region.value,
        label: region.shortLabel,
        products: products
          .filter(
            (item) => getProvinceRegion(item.provinceCode) === region.value,
          )
          .slice(0, 12),
      })),
    ]

    const topRatedSorted = [...products].sort((a, b) => {
      const ratingDiff = (b.rating ?? 0) - (a.rating ?? 0)
      if (ratingDiff !== 0) return ratingDiff
      return (b.reviews ?? 0) - (a.reviews ?? 0)
    })

    return {
      hotProducts,
      tabs: [
        {
          id: 'best-sellers',
          label: 'Bán chạy nhất',
          products: products.slice(0, 12),
        },
      ],
      recommendedTabs: [
        {
          id: 'for-you',
          label: scored.isPersonalized ? 'Dành riêng cho bạn' : 'Gợi ý nổi bật',
          products: recommendedProducts,
        },
      ],
      recommendedProducts,
      isPersonalized: scored.isPersonalized,
      recommendationSubtitle,
      regionTabs,
      topRatedTabs: [
        {
          id: 'top-rated',
          label: 'Đánh giá cao nhất',
          products: topRatedSorted.slice(0, 12),
        },
      ],
      topRatedProducts: topRatedSorted.slice(0, 8),
      isLoading,
    }
  }, [isLoading, rawCards, userId])
}
