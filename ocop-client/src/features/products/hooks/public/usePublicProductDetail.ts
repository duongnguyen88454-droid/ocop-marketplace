import { useEffect, useState } from 'react'

import { useAppSelector } from '@/app/store/hooks'
import { trackEvent } from '@/features/analytics'
import { selectCurrentUser } from '@/features/auth'
import { recordProductSignal } from '@/utils'
import { getApiErrorMessage } from '@/utils/apiError'

import { getPublicProductDetail } from '../../api/publicProductsApi'
import type { PublicProductDetail } from '../../types/publicProduct.types'

interface UsePublicProductDetailResult {
  product: PublicProductDetail | null
  isLoading: boolean
  error: string | null
}

// Hook lấy chi tiết 1 sản phẩm OCOP công khai và ghi nhận hành vi xem để gợi ý cá nhân hóa
export function usePublicProductDetail(
  productId: string,
): UsePublicProductDetailResult {
  const user = useAppSelector(selectCurrentUser)
  const userId = user?.id ?? null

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
        if (!active) return
        setState({ loadedId: productId, product: data, error: null })
        trackEvent({
          eventType: 'PRODUCT_VIEW',
          productId: data.id,
          coopId: data.cooperative.id,
          provinceCode: data.cooperative.provinceCode,
        })

        const minTierPrice =
          data.tiers.length > 0
            ? Math.min(...data.tiers.map((tier) => tier.unitPrice))
            : undefined

        recordProductSignal(userId, {
          productId: data.id,
          name: data.name,
          coopId: data.cooperative.id,
          provinceCode: data.cooperative.provinceCode,
          isPerishable: data.isPerishable,
          price: minTierPrice,
          signalType: 'VIEW',
        })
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
  }, [productId, userId])

  const isLoading = state.loadedId !== productId
  return {
    product: isLoading ? null : state.product,
    isLoading,
    error: isLoading ? null : state.error,
  }
}
