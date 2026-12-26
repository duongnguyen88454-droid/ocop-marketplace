import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { useAppDispatch } from '@/app/store/hooks'
import { setCartItemCount } from '@/features/cart/cartSlice'
import type { CartResponse } from '@/features/cart/types/cart.types'
import { getApiErrorMessage } from '@/utils/apiError'

import { getCart, removeCartItem, updateCartItem } from '../api/cartApi'

const EMPTY_CART: CartResponse = {
  groups: [],
  totalItems: 0,
  estimatedSubtotal: 0,
}

// Hook quản lý trang Giỏ hàng (/cart) nối trực tiếp API BE (/api/v1/cart)
export function useCartItems() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  useEffect(() => {
    let active = true
    void getCart()
      .then((data) => {
        if (!active) return
        setCart(data)
        dispatch(setCartItemCount(data.totalItems))
        setSelectedIds(
          data.groups
            .flatMap((group) => group.items)
            .filter((item) => item.isAvailable)
            .map((item) => item.itemId),
        )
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
  }, [dispatch])

  const allAvailableIds = useMemo(
    () =>
      cart.groups
        .flatMap((group) => group.items)
        .filter((item) => item.isAvailable)
        .map((item) => item.itemId),
    [cart.groups],
  )

  const allSelected =
    allAvailableIds.length > 0 &&
    allAvailableIds.every((id) => selectedIds.includes(id))

  const selectedSummary = useMemo(() => {
    const selectedSet = new Set(selectedIds)
    let count = 0
    let subtotal = 0
    let coopCount = 0

    for (const group of cart.groups) {
      let groupHasSelected = false
      for (const item of group.items) {
        if (item.isAvailable && selectedSet.has(item.itemId)) {
          count += 1
          subtotal += item.lineTotal
          groupHasSelected = true
        }
      }
      if (groupHasSelected) coopCount += 1
    }

    return { count, subtotal, coopCount }
  }, [cart.groups, selectedIds])

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : allAvailableIds)
  }

  const removeSelected = () => {
    if (selectedIds.length === 0) return
    const toRemove = [...selectedIds]
    void Promise.all(toRemove.map((id) => removeCartItem(id)))
      .then(() => getCart())
      .then((freshCart) => {
        setCart(freshCart)
        setSelectedIds([])
        toast.success('Đã xóa các sản phẩm đã chọn')
      })
      .catch((err: unknown) => {
        toast.error(getApiErrorMessage(err, 'Không thể xóa sản phẩm đã chọn'))
      })
  }

  const toggleItem = (itemId: string) => {
    setSelectedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    )
  }

  const toggleGroup = (coopId: string) => {
    const group = cart.groups.find((g) => g.coopId === coopId)
    if (!group) return

    const availableIds = group.items
      .filter((item) => item.isAvailable)
      .map((item) => item.itemId)
    const allGroupSelected =
      availableIds.length > 0 &&
      availableIds.every((id) => selectedIds.includes(id))

    setSelectedIds((prev) => {
      if (allGroupSelected) {
        return prev.filter((id) => !availableIds.includes(id))
      }
      return Array.from(new Set([...prev, ...availableIds]))
    })
  }

  const updateItemQuantity = (itemId: string, nextQuantity: number) => {
    const safeQty = Math.max(1, Math.floor(nextQuantity) || 1)
    void updateCartItem(itemId, { quantity: safeQty })
      .then((updatedCart) => {
        setCart(updatedCart)
        dispatch(setCartItemCount(updatedCart.totalItems))
      })
      .catch((err: unknown) => {
        toast.error(getApiErrorMessage(err, 'Không thể cập nhật số lượng'))
      })
  }

  const removeItem = (itemId: string) => {
    void removeCartItem(itemId)
      .then((updatedCart) => {
        setCart(updatedCart)
        dispatch(setCartItemCount(updatedCart.totalItems))
        setSelectedIds((prev) => prev.filter((id) => id !== itemId))
      })
      .catch((err: unknown) => {
        toast.error(getApiErrorMessage(err, 'Không thể xóa sản phẩm'))
      })
  }

  const proceedToCheckout = () => {
    if (selectedSummary.count === 0) return
    void navigate('/checkout', {
      state: { cart, selectedIds },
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
