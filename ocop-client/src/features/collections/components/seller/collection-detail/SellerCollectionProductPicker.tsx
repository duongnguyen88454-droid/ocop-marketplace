import { SendIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type {
  HtxCollectionItem,
  SellerSelectableProduct,
} from '../../../types/collection.types'
import { checkSellerProductEligibility } from '../../../utils/sellerCollectionEligibility.util'
import { SellerSelectableProductCard } from './SellerSelectableProductCard'

interface SellerCollectionProductPickerProps {
  collection: HtxCollectionItem
  products: SellerSelectableProduct[]
  selectedIds: string[]
  activeSubmittedIds: Set<string>
  remainingSlots: number
  isSubmitting: boolean
  onToggleProduct: (productId: string) => void
  onSubmit: () => void
}

// Lưới 2 cột chọn sản phẩm đạt chuẩn OCOP để đăng ký chiến dịch phía Seller
export function SellerCollectionProductPicker({
  collection,
  products,
  selectedIds,
  activeSubmittedIds,
  remainingSlots,
  isSubmitting,
  onToggleProduct,
  onSubmit,
}: SellerCollectionProductPickerProps) {
  const productCards = products.map((product) => {
    const eligibility = checkSellerProductEligibility(
      product,
      collection,
      activeSubmittedIds,
    )
    const isSelected = selectedIds.includes(product.id)
    const disabled = !eligibility.eligible || (remainingSlots === 0 && !isSelected)

    return (
      <SellerSelectableProductCard
        key={product.id}
        product={product}
        eligibility={eligibility}
        isSelected={isSelected}
        disabled={disabled}
        onToggle={onToggleProduct}
      />
    )
  })

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Chọn sản phẩm đăng ký
          </h2>
          <p className="text-xs text-muted-foreground">
            Còn {remainingSlots} suất - SP đã nộp sẽ tạm khóa sửa giá đến hết chiến dịch.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={selectedIds.length === 0 || isSubmitting}
          onClick={onSubmit}
        >
          <SendIcon className="size-3.5" />
          <span>Gửi đăng ký ({selectedIds.length})</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {productCards}
      </div>
    </section>
  )
}
