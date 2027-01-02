import toast from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { trackEvent } from '@/features/analytics'
import { selectIsAuthenticated } from '@/features/auth'
import { addCartItem } from '@/features/cart/api/cartApi'
import { setCartItemCount } from '@/features/cart/cartSlice'
import { getApiErrorMessage } from '@/utils/apiError'

// Hook dùng chung xử lý thêm sản phẩm vào giỏ hàng; tự chuyển sang trang đăng nhập nếu chưa đăng nhập
export function useAddProductToCart() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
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
      trackEvent({
        eventType: 'ADD_TO_CART',
        productId: targetProductId,
        coopId: group?.coopId,
        metadata: { quantity },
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

