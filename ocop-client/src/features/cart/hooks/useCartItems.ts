import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { useAppDispatch } from '@/app/store/hooks'
import { setCartItemCount } from '@/features/cart/cartSlice'
import type { CartResponse } from '@/features/cart/types/cart.types'

import { getCart } from '../api/cartApi'
import { useCartMutations } from './useCartMutations'
import { useCartSelection } from './useCartSelection'

const EMPTY_CART: CartResponse = {
  groups: [],
  totalItems: 0,
  estimatedSubtotal: 0,
}

// Hook điều phối trang Giỏ hàng (/cart): tải giỏ hàng, ghép chọn sản phẩm (useCartSelection) và thao tác lạc quan (useCartMutations)
export function useCartItems() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART)
  const [isLoading, setIsLoading] = useState(true)
  const cartRef = useRef<CartResponse>(EMPTY_CART)

  useEffect(() => {
    cartRef.current = cart
  }, [cart])

  const {
    selectedIds,
    setSelectedIds,
    allSelected,
    selectedSummary,
    selectAllAvailableFromCart,
    toggleAll,
    toggleItem,
    toggleGroup,
  } = useCartSelection(cart)

  useEffect(() => {
    let active = true
    void getCart()
      .then((data) => {
        if (!active) return
        setCart(data)
        dispatch(setCartItemCount(data.totalItems))
        selectAllAvailableFromCart(data)
      })
      .catch(() => {
        if (active) setCart(EMPTY_CART)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [dispatch, selectAllAvailableFromCart])

  const {
    updateItemQuantity,
    removeItem,
    removeSelected,
    flushPendingQuantityUpdates,
  } = useCartMutations({
    cartRef,
    setCart,
    selectedIds,
    setSelectedIds,
  })

  const proceedToCheckout = async () => {
    if (selectedSummary.count === 0) return
    const synced = await flushPendingQuantityUpdates()
    if (!synced) return

    void navigate('/checkout', {
      state: { cart: cartRef.current, selectedIds },
    })
  }

  return {
    cart,
    isLoading,
    selectedIds,
    allSelected,
    selectedSummary,
    toggleAll,
    toggleItem,
    toggleGroup,
    updateItemQuantity,
    removeItem,
    removeSelected,
    proceedToCheckout,
  }
}
