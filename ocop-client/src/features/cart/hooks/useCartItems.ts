import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

import type { CartResponse } from '@/features/cart/types/cart.types'
import { MOCK_CART_RESPONSE } from '@/mocks'

function recalculateCart(groups: CartResponse['groups']): CartResponse {
  const nonEmptyGroups = groups
    .filter((group) => group.items.length > 0)
    .map((group) => ({
      ...group,
      subtotal: group.items
        .filter((item) => item.isAvailable)
        .reduce((sum, item) => sum + item.lineTotal, 0),
    }))

  const totalItems = nonEmptyGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  )
  const estimatedSubtotal = nonEmptyGroups.reduce(
    (sum, group) => sum + group.subtotal,
    0,
  )

  return {
    groups: nonEmptyGroups,
    totalItems,
    estimatedSubtotal,
  }
}

// Hook quản lý riêng trang Giỏ hàng (/cart): chọn sản phẩm, đổi số lượng, xóa và chuyển sang /checkout
export function useCartItems() {
  const navigate = useNavigate()
  const [cart, setCart] = useState<CartResponse>(MOCK_CART_RESPONSE)
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    MOCK_CART_RESPONSE.groups
      .flatMap((group) => group.items)
      .filter((item) => item.isAvailable)
      .map((item) => item.itemId),
  )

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
    const selectedSet = new Set(selectedIds)
    setCart((prev) => {
      const nextGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.filter((item) => !selectedSet.has(item.itemId)),
      }))
      return recalculateCart(nextGroups)
    })
    setSelectedIds([])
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
    setCart((prev) => {
      const nextGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.map((item) => {
          if (item.itemId !== itemId) return item
          const clamped = Math.min(
            item.availableStock,
            Math.max(item.moq, Math.floor(nextQuantity) || item.moq),
          )
          return {
            ...item,
            quantity: clamped,
            lineTotal: item.unitPrice * clamped,
          }
        }),
      }))
      return recalculateCart(nextGroups)
    })
  }

  const removeItem = (itemId: string) => {
    setCart((prev) => {
      const nextGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.itemId !== itemId),
      }))
      return recalculateCart(nextGroups)
    })
    setSelectedIds((prev) => prev.filter((id) => id !== itemId))
  }

  const proceedToCheckout = () => {
    if (selectedSummary.count === 0) return
    void navigate('/checkout', {
      state: { cart, selectedIds },
    })
  }

  return {
    cart,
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

