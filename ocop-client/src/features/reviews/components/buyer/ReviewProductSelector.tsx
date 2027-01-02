import { CheckCircle2Icon } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { ReviewableSubOrderProduct } from '../../types/review.types'

interface ReviewProductSelectorProps {
  products: ReviewableSubOrderProduct[]
  reviewedSet: ReadonlySet<string>
  selectedProductId: string
  onSelect: (productId: string) => void
  disabled?: boolean
}

// Danh sách sản phẩm trong đơn con để Buyer chọn sản phẩm cần đánh giá (chỉ 1 lần/sản phẩm)
export function ReviewProductSelector({
  products,
  reviewedSet,
  selectedProductId,
  onSelect,
  disabled = false,
}: ReviewProductSelectorProps) {
  if (products.length === 1) {
    const only = products[0]
    return (
      <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
        <p className="text-sm font-semibold text-foreground">
          {only.productName}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
          Số lượng: {only.quantity} SP · Lô {only.batchCode}
        </p>
      </div>
    )
  }

  const productButtons = products.map((product) => {
    const isReviewed = reviewedSet.has(product.productId)
    const isSelected = selectedProductId === product.productId

    return (
      <button
        key={product.productId}
        type="button"
        disabled={disabled || isReviewed}
        onClick={() => onSelect(product.productId)}
        className={cn(
          'flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors',
          isReviewed
            ? 'cursor-default border-border/60 bg-muted/30 text-muted-foreground'
            : isSelected
              ? 'cursor-pointer border-primary bg-primary-light/60 text-foreground'
              : 'cursor-pointer border-border bg-card text-foreground hover:bg-muted/40',
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.productName}</p>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            Số lượng: {product.quantity} SP · Lô {product.batchCode}
          </p>
        </div>
        {isReviewed && (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
            <CheckCircle2Icon className="size-3.5" />
            Đã đánh giá
          </span>
        )}
      </button>
    )
  })

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">
        Chọn sản phẩm cần đánh giá ({products.length} sản phẩm trong đơn)
      </p>
      <div className="max-h-40 space-y-2 overflow-y-auto pr-0.5">
        {productButtons}
      </div>
    </div>
  )
}

