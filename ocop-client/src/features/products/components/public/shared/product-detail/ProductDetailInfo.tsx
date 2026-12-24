import { useState } from 'react'

import { ProductCooperativeCard } from './ProductCooperativeCard'
import { ProductDetailHeader } from './ProductDetailHeader'
import { ProductOrderBox } from './ProductOrderBox'
import { ProductPriceSummary } from './ProductPriceSummary'
import { ProductWholesaleTiers } from './ProductWholesaleTiers'
import type { PublicProductDetail } from '../../../../types/publicProduct.types'

interface ProductDetailInfoProps {
  product: PublicProductDetail
  onAddToCart?: (productId: string, quantity: number) => void | Promise<void>
}

// Khối thông tin sản phẩm, bảng giá sỉ bậc thang, chọn số lượng và thẻ Hợp tác xã
export function ProductDetailInfo({
  product,
  onAddToCart,
}: ProductDetailInfoProps) {
  const sortedTiers = [...product.tiers].sort(
    (a, b) => a.minQuantity - b.minQuantity,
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

  const clampQuantity = (next: number) =>
    Math.min(maxStock, Math.max(moq, Math.floor(next) || moq))

  const handleAddClick = async () => {
    if (isAdding || product.availableStock < moq) return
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

  return (
    <div className="flex flex-col gap-5">
      <ProductDetailHeader
        name={product.name}
        ratingAvg={product.ratingAvg}
        soldCount={product.soldCount}
        weightKg={product.weightKg}
      />

      <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5">
        <ProductPriceSummary unitPrice={unitPrice} />

        {sortedTiers.length > 0 && (
          <div className="border-t border-border pt-4">
            <ProductWholesaleTiers
              tiers={sortedTiers}
              activeMinQuantity={activeTier?.minQuantity ?? moq}
              onSelectQuantity={(minQty) => setQuantity(clampQuantity(minQty))}
            />
          </div>
        )}

        <div className="border-t border-border pt-4">
          <ProductOrderBox
            quantity={quantity}
            moq={moq}
            maxStock={maxStock}
            subtotal={subtotal}
            isOutOfStock={product.availableStock < moq}
            isAdding={isAdding}
            addedSuccess={addedSuccess}
            onQuantityChange={(next) => setQuantity(clampQuantity(next))}
            onAddClick={() => void handleAddClick()}
          />
        </div>
      </div>

      <ProductCooperativeCard cooperative={product.cooperative} />
    </div>
  )
}
