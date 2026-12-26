import { useMemo, useState } from 'react'

import type { PublicProductDetail } from '../../types/publicProduct.types'

// Hook dùng chung tính bậc giá sỉ, số lượng đặt (tuân thủ MOQ/tồn kho) và trạng thái thêm vào giỏ
export function useProductOrderSelection(
  product: PublicProductDetail,
  onAddToCart?: (productId: string, quantity: number) => void | Promise<void>,
) {
  const sortedTiers = useMemo(
    () => [...product.tiers].sort((a, b) => a.minQuantity - b.minQuantity),
    [product.tiers],
  )
  const moq = sortedTiers[0]?.minQuantity ?? 1
  const maxStock = Math.max(moq, product.availableStock)

  const [quantity, setQuantity] = useState(moq)
  const [isAdding, setIsAdding] = useState(false)
  const [addedSuccess, setAddedSuccess] = useState(false)

  const activeTier =
    [...sortedTiers].reverse().find((tier) => quantity >= tier.minQuantity) ??
    sortedTiers[0]
  const unitPrice = activeTier?.unitPrice ?? 0
  const subtotal = unitPrice * quantity
  const isOutOfStock = product.availableStock < moq

  const clampQuantity = (next: number) =>
    Math.min(maxStock, Math.max(moq, Math.floor(next) || moq))

  const setSafeQuantity = (next: number) => setQuantity(clampQuantity(next))

  const handleAddClick = async () => {
    if (isAdding || isOutOfStock) return
    setIsAdding(true)
    try {
      await (onAddToCart
        ? onAddToCart(product.id, quantity)
        : new Promise((resolve) => setTimeout(resolve, 350)))
      setAddedSuccess(true)
      setTimeout(() => setAddedSuccess(false), 2000)
    } finally {
      setIsAdding(false)
    }
  }

  return {
    sortedTiers,
    moq,
    maxStock,
    quantity,
    activeTier,
    unitPrice,
    subtotal,
    isOutOfStock,
    isAdding,
    addedSuccess,
    setSafeQuantity,
    handleAddClick,
  }
}

