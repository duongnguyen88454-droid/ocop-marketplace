import { useCallback, useMemo, useState } from 'react'

import type { CartResponse } from '@/features/cart/types/cart.types'

// Hook nhỏ quản lý trạng thái tích chọn sản phẩm, nhóm HTX và tổng tiền tạm tính trong giỏ hàng
export function useCartSelection(cart: CartResponse) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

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

  const selectAllAvailableFromCart = useCallback((data: CartResponse) => {
    setSelectedIds(
      data.groups
        .flatMap((group) => group.items)
        .filter((item) => item.isAvailable)
        .map((item) => item.itemId),
    )
  }, [])

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : allAvailableIds)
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

  return {
    selectedIds,
    setSelectedIds,
    allSelected,
    selectedSummary,
    selectAllAvailableFromCart,
    toggleAll,
    toggleItem,
    toggleGroup,
  }
}

