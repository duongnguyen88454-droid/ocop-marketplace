import { useEffect, useState } from 'react'

import { getPublicProducts } from '@/features/products/api/publicProductsApi'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

interface UseCooperativeProductsResult {
  products: PublicProductCard[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm thuộc 1 HTX từ API GET /api/v1/products?coopId={coopId} (kèm isLoading)
export function useCooperativeProducts(
  coopId: string,
): UseCooperativeProductsResult {
  const [state, setState] = useState<{
    loadedCoopId: string | null
    products: PublicProductCard[]
  }>({
    loadedCoopId: null,
    products: [],
  })

  useEffect(() => {
    let active = true
    void getPublicProducts({ coopId, page: 1, limit: 50 })
      .then((res) => {
        if (active) setState({ loadedCoopId: coopId, products: res.items })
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
