import { CheckIcon, ImageIcon, StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { SellerSelectableProduct } from '../../../types/collection.types'
import type { ProductEligibilityCheck } from '../../../utils/sellerCollectionEligibility.util'

interface SellerSelectableProductCardProps {
  product: SellerSelectableProduct
  eligibility: ProductEligibilityCheck
  isSelected: boolean
  disabled: boolean
  onToggle: (productId: string) => void
}

// Một thẻ chọn sản phẩm đạt chuẩn OCOP trong lưới 2 cột phía Seller
export function SellerSelectableProductCard({
  product,
  eligibility,
  isSelected,
  disabled,
  onToggle,
}: SellerSelectableProductCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onToggle(product.id)}
      className={cn(
        'relative flex items-start gap-3 rounded-xl p-3 text-left transition-colors',
        isSelected
          ? 'bg-primary/8 ring-1 ring-primary/45'
          : 'bg-muted/35 hover:bg-muted/60',
        disabled && 'cursor-not-allowed opacity-55 hover:bg-muted/35',
      )}
    >
      {product.thumbnailUrl ? (
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          loading="lazy"
          className="size-14 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <ImageIcon className="size-5" />
        </div>
      )}

      <div className="min-w-0 flex-1 pr-6">
        <p
          title={product.name}
          className="truncate text-sm leading-snug font-medium text-foreground"
        >
          {product.name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-0.5 font-medium text-[#A6822A]">
            <StarIcon className="size-3 fill-current" />
            <span>{product.ocopStar}★</span>
          </span>
          <span>· Tồn: {product.availableStock}</span>
          <span>· MOQ: {product.moq}</span>
        </div>
        {!eligibility.eligible && eligibility.reason && (
          <p className="mt-1 line-clamp-1 text-[11px] text-destructive">
            {eligibility.reason}
          </p>
        )}
      </div>

      <span
        className={cn(
          'absolute top-3 right-3 flex size-5 items-center justify-center rounded-md border transition-colors',
          isSelected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-card',
        )}
      >
        {isSelected && <CheckIcon className="size-3.5" />}
      </span>
    </button>
  )
}

