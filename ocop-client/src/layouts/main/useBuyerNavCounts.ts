import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { selectAuthInitialized, selectCurrentUser } from '@/features/auth'
import { getCart } from '@/features/cart/api/cartApi'
import {
  clearCartItemCount,
  selectCartItemCount,
  setCartItemCount,
} from '@/features/cart/cartSlice'
import { getBuyerOrders } from '@/features/orders/api/ordersApi'

// Đồng bộ số lượng sản phẩm trong giỏ hàng và tổng số đơn hàng của Buyer cho thanh điều hướng
export function useBuyerNavCounts(enabled = true) {
  const dispatch = useAppDispatch()
  const { pathname } = useLocation()
  const user = useAppSelector(selectCurrentUser)
  const isInitialized = useAppSelector(selectAuthInitialized)
  const cartItemCount = useAppSelector(selectCartItemCount)
  const [orderCount, setOrderCount] = useState(0)
  const buyerId = user?.role === 'BUYER' ? user.id : null

  useEffect(() => {
    if (!buyerId) {
      dispatch(clearCartItemCount())
      return
    }
    if (!isInitialized || !enabled) return

    let active = true
    const loadCounts = async () => {
      try {
        const [cartRes, ordersRes] = await Promise.allSettled([
          getCart(),
          getBuyerOrders({ page: 1, limit: 1 }),
        ])
        if (!active) return
        if (cartRes.status === 'fulfilled') {
          dispatch(setCartItemCount(cartRes.value.totalItems))
        }
        if (ordersRes.status === 'fulfilled') {
          setOrderCount(ordersRes.value.total)
        }
      } catch {
        // Bỏ qua lỗi im lặng trên thanh điều hướng
      }
    }

    void loadCounts()
    return () => {
      active = false
    }
  }, [buyerId, dispatch, enabled, isInitialized, pathname])

  return {
    cartItemCount: buyerId ? cartItemCount : 0,
    orderCount: buyerId ? orderCount : 0,
  }
}

