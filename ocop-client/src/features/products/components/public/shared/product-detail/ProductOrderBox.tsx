import { useState } from 'react'
import {
  CheckIcon,
  Loader2Icon,
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
} from 'lucide-react'

interface ProductOrderBoxProps {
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

// Khối chọn số lượng đặt sỉ (2 nút tròn +/- + ô nhập số tự do kiểm tra MOQ khi blur), tạm tính và nút thêm vào giỏ
export function ProductOrderBox({
  quantity,
  moq,
  maxStock,
  subtotal,
  isOutOfStock,
  isAdding,
  addedSuccess,
  onQuantityChange,
  onAddClick,
}: ProductOrderBoxProps) {
  const [draftValue, setDraftValue] = useState<string | null>(null)
  const displayValue = draftValue ?? String(quantity)

  const handleInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '')
    setDraftValue(digitsOnly)

    if (digitsOnly !== '') {
      const parsed = Number(digitsOnly)
      if (parsed >= moq && parsed <= maxStock) {
        onQuantityChange(parsed)
      }
    }
  }

  const commitDraft = () => {
    if (draftValue === null) return

    const parsed = Number(draftValue)
    const committed =
      draftValue === '' || !Number.isFinite(parsed) || parsed < moq
        ? moq
        : Math.min(maxStock, Math.floor(parsed))

    onQuantityChange(committed)
    setDraftValue(null)
  }

  const handleStep = (delta: number) => {
    setDraftValue(null)
    onQuantityChange(quantity + delta)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="block text-sm text-muted-foreground">
            Số lượng đặt sỉ
          </span>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              aria-label="Giảm số lượng"
              disabled={quantity <= moq}
              onClick={() => handleStep(-1)}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <MinusIcon className="size-4" />
            </button>

            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={displayValue}
              aria-label="Số lượng sản phẩm"
              onChange={(event) => handleInputChange(event.target.value)}
              onBlur={commitDraft}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  commitDraft()
                  event.currentTarget.blur()
                }
              }}
              className="h-10 w-14 bg-transparent text-center text-base font-bold text-foreground tabular-nums outline-none"
            />

            <button
              type="button"
              aria-label="Tăng số lượng"
              disabled={quantity >= maxStock}
              onClick={() => handleStep(1)}
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-muted-foreground">Tạm tính</p>
          <p className="text-xl font-bold text-primary tabular-nums">
            {subtotal.toLocaleString('vi-VN')}đ
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={isAdding || isOutOfStock}
        onClick={onAddClick}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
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
            <span>Thêm vào giỏ hàng</span>
          </>
        )}
      </button>
    </div>
  )
}
