import { CheckIcon, PackageIcon, StarIcon } from 'lucide-react'

import type { HtxProductSummary } from '@/features/products/types/product.types'
import { cn } from '@/lib/utils'

interface SellerCollectionProductPickerProps {
  products: HtxProductSummary[]
  selectedIds: string[]
  isRegistrationOpen: boolean
  remainingQuota: number
  onToggle: (productId: string) => void
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bộ chọn sản phẩm đang mở bán & còn hạn OCOP để HTX đăng ký tham gia chiến dịch
export function SellerCollectionProductPicker({
  products,
  selectedIds,
  isRegistrationOpen,
  remainingQuota,
  onToggle,
}: SellerCollectionProductPickerProps) {
  if (!isRegistrationOpen) {
    return (
      <div className="rounded-xl bg-muted/35 p-5 text-center text-xs text-muted-foreground">
        Chiến dịch hiện không nằm trong thời gian mở đăng ký cho HTX.
      </div>
    )
  }

  if (remainingQuota <= 0) {
    return (
      <div className="rounded-xl bg-muted/35 p-5 text-center text-xs text-muted-foreground">
        HTX đã đăng ký đủ số lượng sản phẩm tối đa cho chiến dịch này.
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-muted/35 p-4 text-xs text-muted-foreground">
        <PackageIcon className="size-4 shrink-0" />
        <span>
          Không còn sản phẩm đang mở bán &amp; còn hạn OCOP nào chưa đăng ký.
        </span>
      </div>
    )
  }

  const productCards = products.map((product) => {
    const isSelected = selectedIds.includes(product.id)
    const minPrice =
      product.tiers.length > 0
        ? Math.min(...product.tiers.map((t) => t.unitPrice))
        : 0

    return (
      <button
        key={product.id}
        type="button"
        onClick={() => onToggle(product.id)}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors',
          isSelected
            ? 'border-primary bg-primary/5'
            : 'border-border/60 bg-card hover:bg-muted/40',
        )}
      >
        <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
          {product.thumbnailUrl ? (
            <img
              src={product.thumbnailUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
              OCOP
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">
            {product.name}
          </p>
          <div className="mt-0.5 flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#A6822A]">
              {product.ocopStar ?? 3}
              <StarIcon className="size-2.5 fill-[#A6822A] text-[#A6822A]" />
            </span>
            <span className="font-bold text-primary tabular-nums">
              {formatPriceVnd(minPrice)}
            </span>
          </div>
        </div>

        <span
          className={cn(
            'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
            isSelected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background',
          )}
        >
          {isSelected && <CheckIcon className="size-3" />}
        </span>
      </button>
    )
  })

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">{productCards}</div>
  )
}

