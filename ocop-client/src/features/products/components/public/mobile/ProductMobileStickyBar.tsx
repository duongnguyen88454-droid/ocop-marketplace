import {
  CheckIcon,
  Loader2Icon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
} from 'lucide-react'

interface ProductMobileStickyBarProps {
  quantity: number
  moq: number
  maxStock: number
  subtotal: number
  isOutOfStock: boolean
  isAdding: boolean
  addedSuccess: boolean
  onQuantityChange: (nextQuantity: number) => void
  onAddClick: () => void
}

// Thanh đặt hàng cố định đáy màn hình Mobile tách 2 hàng thoáng:
// Hàng 1: bộ chọn số lượng (trái) & tạm tính (phải) | Hàng 2: nút Thêm vào giỏ hàng toàn chiều rộng
export function ProductMobileStickyBar({
  quantity,
  moq,
  maxStock,
  subtotal,
  isOutOfStock,
  isAdding,
  addedSuccess,
  onQuantityChange,
  onAddClick,
}: ProductMobileStickyBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card px-3.5 py-3 shadow-sm">
      <div className="mx-auto max-w-lg space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              aria-label="Giảm số lượng"
              disabled={quantity <= moq}
              onClick={() => onQuantityChange(quantity - 1)}
              className="grid size-8 cursor-pointer place-items-center rounded-lg border border-border bg-background text-foreground disabled:opacity-40"
            >
              <MinusIcon className="size-4" />
            </button>

            <span className="min-w-9 text-center text-sm font-bold text-foreground tabular-nums">
              {quantity}
            </span>

            <button
              type="button"
              aria-label="Tăng số lượng"
              disabled={quantity >= maxStock}
              onClick={() => onQuantityChange(quantity + 1)}
              className="grid size-8 cursor-pointer place-items-center rounded-lg border border-border bg-background text-foreground disabled:opacity-40"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>

          <div className="text-right">
            <span className="block text-[11px] leading-none text-muted-foreground">
              Tạm tính
            </span>
            <p className="mt-1 text-base font-bold leading-none text-primary tabular-nums">
              {subtotal.toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isAdding || isOutOfStock}
          onClick={onAddClick}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors active:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAdding ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : addedSuccess ? (
            <>
              <CheckIcon className="size-4" />
              <span>Đã thêm vào giỏ hàng</span>
            </>
          ) : (
            <>
              <ShoppingCartIcon className="size-4" />
              <span>{isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
