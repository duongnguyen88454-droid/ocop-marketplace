import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

import { getPublicProducts } from '../../api/publicProductsApi'
import type { PublicProductCard } from '../../types/publicProduct.types'

interface CatalogState {
  resolvedKeyword: string | null
  products: PublicProductCard[]
}

interface UsePublicProductsCatalogResult {
  products: PublicProductCard[]
  isLoading: boolean
}

// Hook lấy danh sách sản phẩm OCOP công khai từ API GET /api/v1/products
// Khi có ?keyword trên URL, BE tự tìm không dấu tiếng Việt và xếp hạng đúng 3 tầng ưu tiên
export function usePublicProductsCatalog(): UsePublicProductsCatalogResult {
  const [searchParams] = useSearchParams()
  const keyword = (searchParams.get('keyword') ?? '').trim()

  const [state, setState] = useState<CatalogState>({
    resolvedKeyword: null,
    products: [],
  })

  useEffect(() => {
    let active = true
    const delayMs = keyword ? 200 : 0

    const timer = window.setTimeout(() => {
      void getPublicProducts({
        keyword: keyword || undefined,
        page: 1,
        limit: 100,
      })
        .then((res) => {
          if (active) {
            setState({ resolvedKeyword: keyword, products: res.items })
          }
        })
        .catch(() => {
          if (active) {
            setState({ resolvedKeyword: keyword, products: [] })
          }
        })
    }, delayMs)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [keyword])

  const isLoading = state.resolvedKeyword !== keyword
  return {
    products: isLoading ? [] : state.products,
    isLoading,
  }
}
