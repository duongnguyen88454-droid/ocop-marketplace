import { useEffect, useState } from 'react'

import { trackEvent } from '@/features/analytics'
import { previewCheckout } from '@/features/orders/api/ordersApi'
import type { CheckoutQuote } from '@/features/orders/types/order.types'
import { getApiErrorMessage } from '@/utils/apiError'

import { getCart } from '../api/cartApi'
import type { CheckoutRouteState } from '../types/cart.types'

// Hook tải báo giá tách đơn (/orders/preview) từ danh sách sản phẩm khả dụng trong giỏ hàng
export function useCheckoutQuote(
  routeState: CheckoutRouteState | null,
  onHydrateAddress: (address: string, provinceCode: string) => void,
) {
  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState(true)
  const [quoteError, setQuoteError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const loadPreview = async () => {
      try {
        let itemIds = routeState?.selectedIds ?? []
        if (itemIds.length === 0) {
          const currentCart = routeState?.cart ?? (await getCart())
          itemIds = currentCart.groups
            .flatMap((group) => group.items)
            .filter((item) => item.isAvailable)
            .map((item) => item.itemId)
        }

        if (itemIds.length === 0) {
          if (active) {
            setQuoteError('Không có sản phẩm khả dụng trong giỏ hàng để đặt')
          }
          return
        }

        const preview = await previewCheckout({ cartItemIds: itemIds })
        if (!active) return

        setQuote(preview)
        trackEvent({
          eventType: 'CHECKOUT_START',
          metadata: {
            itemCount: itemIds.length,
            totalAmount: preview.totalAmount,
          },
        })
        onHydrateAddress(preview.shippingAddress, preview.provinceCode ?? '')
      } catch (err) {
        if (active) {
          setQuoteError(
            getApiErrorMessage(err, 'Không thể tính báo giá đơn hàng'),
          )
        }
      } finally {
        if (active) setIsLoadingQuote(false)
      }
    }

    void loadPreview()
    return () => {
      active = false
    }
  }, [onHydrateAddress, routeState])

  return { quote, isLoadingQuote, quoteError }
}

