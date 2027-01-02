import { useEffect, useState } from 'react'

import { getPublicProducts } from '@/features/products/api/publicProductsApi'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type { RelatedProduct } from '@/types'

// Chuyển danh sách `PublicProductCard` đã tải sẵn sang top sản phẩm bán chạy dạng `RelatedProduct` (không cần gọi API lặp)
export function toBestSellerRelatedProducts(
  products: PublicProductCard[],
  limit = 8,
): RelatedProduct[] {
  return [...products]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, limit)
    .map((card) => ({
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
    }))
}

interface UseCooperativeBestSellersResult {
  products: RelatedProduct[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm bán chạy của 1 HTX từ API GET /api/v1/products?coopId={coopId}&sortBy=best_selling
export function useCooperativeBestSellers(
  coopId: string,
): UseCooperativeBestSellersResult {
  const [state, setState] = useState<{
    loadedCoopId: string | null
    products: RelatedProduct[]
  }>({
    loadedCoopId: null,
    products: [],
  })

  useEffect(() => {
    let active = true
    void getPublicProducts({
      coopId,
      sortBy: 'best_selling',
      page: 1,
      limit: 8,
    })
      .then((res) => {
        if (!active) return
        setState({
          loadedCoopId: coopId,
          products: res.items.map((card) => ({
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
          })),
        })
      })
      .catch(() => {
        if (active) setState({ loadedCoopId: coopId, products: [] })
      })

    return () => {
      active = false
    }
  }, [coopId])

  const isLoading = state.loadedCoopId !== coopId
  return {
    products: isLoading ? [] : state.products,
    isLoading,
  }
}
