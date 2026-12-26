import { useEffect, useState } from 'react'

import { getPublicProducts } from '../../api/publicProductsApi'
import type { PublicProductCard } from '../../types/publicProduct.types'

interface UsePublicProductsCatalogResult {
  products: PublicProductCard[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm OCOP công khai từ API GET /api/v1/products (kèm trạng thái isLoading thật)
export function usePublicProductsCatalog(): UsePublicProductsCatalogResult {
  const [products, setProducts] = useState<PublicProductCard[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void getPublicProducts({ page: 1, limit: 20 })
      .then((res) => {
        if (active) setProducts(res.items)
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

  return { products, isLoading }
}
