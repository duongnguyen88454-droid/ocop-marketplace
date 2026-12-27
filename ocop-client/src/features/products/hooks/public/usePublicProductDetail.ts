import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicProductDetail } from '../../api/publicProductsApi'
import type { PublicProductDetail } from '../../types/publicProduct.types'

interface UsePublicProductDetailResult {
  product: PublicProductDetail | null
  isLoading: boolean
  error: string | null
}

// Hook lấy chi tiết 1 sản phẩm OCOP công khai từ API GET /api/v1/products/:productId
export function usePublicProductDetail(
  productId: string,
): UsePublicProductDetailResult {
  const [state, setState] = useState<{
    loadedId: string | null
    product: PublicProductDetail | null
    error: string | null
  }>({
    loadedId: null,
    product: null,
    error: null,
  })

  useEffect(() => {
    let active = true
    void getPublicProductDetail(productId)
      .then((data) => {
        if (active) {
          setState({ loadedId: productId, product: data, error: null })
          trackEvent({
            eventType: 'PRODUCT_VIEW',
            productId: data.id,
            coopId: data.cooperative.id,
            provinceCode: data.cooperative.provinceCode,
          })
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setState({
            loadedId: productId,
            product: null,
            error: getApiErrorMessage(err, 'Không tìm thấy sản phẩm'),
          })
        }
      })

    return () => {
      active = false
    }
  }, [productId])

  const isLoading = state.loadedId !== productId
  return {
    product: isLoading ? null : state.product,
    isLoading,
    error: isLoading ? null : state.error,
  }
}
