import toast from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { trackEvent } from '@/features/analytics'
import { selectCurrentUser, selectIsAuthenticated } from '@/features/auth'
import { addCartItem } from '@/features/cart/api/cartApi'
import { setCartItemCount } from '@/features/cart/cartSlice'
import { recordProductSignal } from '@/utils'
import { getApiErrorMessage } from '@/utils/apiError'

// Hook dùng chung xử lý thêm sản phẩm vào giỏ hàng + ghi nhận tín hiệu CART cho gợi ý cá nhân hóa
export function useAddProductToCart() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const user = useAppSelector(selectCurrentUser)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  return async (targetProductId: string, quantity: number) => {
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng')
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    try {
      const cart = await addCartItem({ productId: targetProductId, quantity })
      dispatch(setCartItemCount(cart.totalItems))
      const group = cart.groups.find(({ items }) =>
        items.some(({ productId }) => productId === targetProductId),
      )
      const addedItem = group?.items.find(
        ({ productId }) => productId === targetProductId,
      )

      trackEvent({
        eventType: 'ADD_TO_CART',
        productId: targetProductId,
        coopId: group?.coopId,
        metadata: { quantity },
      })

      recordProductSignal(user?.id, {
        productId: targetProductId,
        name: addedItem?.productName,
        coopId: group?.coopId,
        price: addedItem?.unitPrice,
        signalType: 'CART',
      })

      toast.success('Đã thêm sản phẩm vào giỏ hàng')
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, 'Không thể thêm sản phẩm vào giỏ hàng'),
      )
      throw err
    }
  }
}
