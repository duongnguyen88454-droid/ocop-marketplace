import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { useAppDispatch } from '@/app/store/hooks'
import { setCartItemCount } from '@/features/cart/cartSlice'
import type { CartResponse } from '@/features/cart/types/cart.types'
import { getApiErrorMessage } from '@/utils/apiError'

import { removeCartItem, updateCartItem } from '../api/cartApi'
import {
  applyOptimisticQuantity,
  applyOptimisticRemove,
} from '../utils/cartOptimistic'

const QUANTITY_DEBOUNCE_MS = 350

interface PendingQuantitySync {
  timer: ReturnType<typeof setTimeout>
  quantity: number
  rollbackCart: CartResponse
}

interface UseCartMutationsParams {
  cartRef: React.RefObject<CartResponse>
  setCart: Dispatch<SetStateAction<CartResponse>>
  selectedIds: string[]
  setSelectedIds: Dispatch<SetStateAction<string[]>>
}

// Hook nhỏ xử lý Optimistic UI (0ms) + Debounce 350ms cho cập nhật số lượng và xóa sản phẩm trong giỏ
export function useCartMutations({
  cartRef,
  setCart,
  selectedIds,
  setSelectedIds,
}: UseCartMutationsParams) {
  const dispatch = useAppDispatch()
  const pendingQtyMapRef = useRef<Map<string, PendingQuantitySync>>(new Map())

  useEffect(() => {
    const pendingMap = pendingQtyMapRef.current
    return () => {
      for (const pending of pendingMap.values()) {
        clearTimeout(pending.timer)
      }
      pendingMap.clear()
    }
  }, [])

  const cancelPendingItem = (itemId: string) => {
    const pending = pendingQtyMapRef.current.get(itemId)
    if (pending) {
      clearTimeout(pending.timer)
      pendingQtyMapRef.current.delete(itemId)
    }
  }

  const updateItemQuantity = (itemId: string, nextQuantity: number) => {
    const safeQty = Math.max(1, Math.floor(nextQuantity) || 1)
    const existingPending = pendingQtyMapRef.current.get(itemId)
    const rollbackCart = existingPending?.rollbackCart ?? cartRef.current

    if (existingPending) clearTimeout(existingPending.timer)

    setCart((prev) => applyOptimisticQuantity(prev, itemId, safeQty))

    const timer = setTimeout(() => {
      pendingQtyMapRef.current.delete(itemId)
      void updateCartItem(itemId, { quantity: safeQty })
        .then((serverCart) => {
          if (!pendingQtyMapRef.current.has(itemId)) {
            setCart(serverCart)
            dispatch(setCartItemCount(serverCart.totalItems))
          }
        })
        .catch((err: unknown) => {
          setCart(rollbackCart)
          dispatch(setCartItemCount(rollbackCart.totalItems))
          toast.error(getApiErrorMessage(err, 'Không thể cập nhật số lượng'))
        })
    }, QUANTITY_DEBOUNCE_MS)

    pendingQtyMapRef.current.set(itemId, {
      timer,
      quantity: safeQty,
      rollbackCart,
    })
  }

  const removeItem = (itemId: string) => {
    cancelPendingItem(itemId)
    const rollbackCart = cartRef.current
    const rollbackSelected = selectedIds

    const optimisticCart = applyOptimisticRemove(rollbackCart, itemId)
    setCart(optimisticCart)
    dispatch(setCartItemCount(optimisticCart.totalItems))
    setSelectedIds((prev) => prev.filter((id) => id !== itemId))

    void removeCartItem(itemId)
      .then((serverCart) => {
        if (pendingQtyMapRef.current.size === 0) {
          setCart(serverCart)
          dispatch(setCartItemCount(serverCart.totalItems))
        }
      })
      .catch((err: unknown) => {
        setCart(rollbackCart)
        dispatch(setCartItemCount(rollbackCart.totalItems))
        setSelectedIds(rollbackSelected)
        toast.error(getApiErrorMessage(err, 'Không thể xóa sản phẩm'))
      })
  }

  const removeSelected = () => {
    if (selectedIds.length === 0) return

    const idsToDelete = [...selectedIds]
    idsToDelete.forEach(cancelPendingItem)

    const rollbackCart = cartRef.current
    const rollbackSelected = selectedIds

    let optimisticCart = rollbackCart
    for (const id of idsToDelete) {
      optimisticCart = applyOptimisticRemove(optimisticCart, id)
    }
    setCart(optimisticCart)
    dispatch(setCartItemCount(optimisticCart.totalItems))
    setSelectedIds([])

    void Promise.all(idsToDelete.map((id) => removeCartItem(id)))
      .then((results) => {
        const latestCart = results[results.length - 1]
        if (latestCart && pendingQtyMapRef.current.size === 0) {
          setCart(latestCart)
          dispatch(setCartItemCount(latestCart.totalItems))
        }
      })
      .catch((err: unknown) => {
        setCart(rollbackCart)
        dispatch(setCartItemCount(rollbackCart.totalItems))
        setSelectedIds(rollbackSelected)
        toast.error(
          getApiErrorMessage(err, 'Không thể xóa các sản phẩm đã chọn'),
        )
      })
  }

  const flushPendingQuantityUpdates = async (): Promise<boolean> => {
    const pendingEntries = Array.from(pendingQtyMapRef.current.entries())
    if (pendingEntries.length === 0) return true

    for (const [id, entry] of pendingEntries) {
      clearTimeout(entry.timer)
      pendingQtyMapRef.current.delete(id)
    }

    try {
      await Promise.all(
        pendingEntries.map(([id, entry]) =>
          updateCartItem(id, { quantity: entry.quantity }),
        ),
      )
      return true
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể đồng bộ số lượng giỏ hàng'))
      return false
    }
  }

  return {
    updateItemQuantity,
    removeItem,
    removeSelected,
    flushPendingQuantityUpdates,
  }
}

