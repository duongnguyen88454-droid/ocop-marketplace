import { useEffect, useState } from 'react'

import { getPublicProducts } from '@/features/products/api/publicProductsApi'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type { RelatedProduct, RelatedProductTab } from '@/types'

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

interface UseHomeProductTabsResult {
  tabs: RelatedProductTab[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm nổi bật trang chủ từ API GET /api/v1/products (kèm trạng thái isLoading)
export function useHomeProductTabs(): UseHomeProductTabsResult {
  const [products, setProducts] = useState<RelatedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getPublicProducts({ sortBy: 'best_selling', page: 1, limit: 12 })
      .then((res) => {
        if (!active) return
        setProducts(res.items.map(mapCardToRelatedProduct))
      })
      .catch(() => {
        if (active) setProducts([])
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return {
    tabs: [
      {
        id: 'best-sellers',
        label: 'Bán chạy nhất',
        products,
      },
    ],
    isLoading,
  }
}
