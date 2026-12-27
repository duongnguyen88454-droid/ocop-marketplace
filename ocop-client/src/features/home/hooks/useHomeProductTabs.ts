import { useEffect, useState } from 'react'

import {
  getProvinceRegion,
  VIETNAM_REGION_OPTIONS,
} from '@/constants/vietnamProvinces'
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
  regionTabs: RelatedProductTab[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm nổi bật trang chủ và phân nhóm sẵn theo 3 Miền Bắc - Trung - Nam
export function useHomeProductTabs(): UseHomeProductTabsResult {
  const [products, setProducts] = useState<RelatedProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getPublicProducts({ sortBy: 'best_selling', page: 1, limit: 30 })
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

  const regionTabs: RelatedProductTab[] = [
    { id: 'all-regions', label: 'Cả 3 Miền', products: products.slice(0, 12) },
    ...VIETNAM_REGION_OPTIONS.map((region) => ({
      id: region.value,
      label: region.shortLabel,
      products: products
        .filter((item) => getProvinceRegion(item.provinceCode) === region.value)
        .slice(0, 12),
    })),
  ]

  return {
    tabs: [
      {
        id: 'best-sellers',
        label: 'Bán chạy nhất',
        products: products.slice(0, 12),
      },
    ],
    regionTabs,
    isLoading,
  }
}
