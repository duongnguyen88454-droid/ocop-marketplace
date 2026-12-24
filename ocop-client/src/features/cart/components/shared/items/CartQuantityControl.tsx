import { MinusIcon, PlusIcon } from 'lucide-react'

interface CartQuantityControlProps {
  productName: string
  quantity: number
  moq: number
  availableStock: number
  disabled: boolean
  onChange: (nextQuantity: number) => void
}

// Bộ tăng/giảm số lượng sản phẩm trong giỏ hàng (giới hạn trong khoảng MOQ..availableStock)
export function CartQuantityControl({
  productName,
  quantity,
  moq,
  availableStock,
  disabled,
  onChange,
}: CartQuantityControlProps) {
  return (
    <div className="inline-flex items-center rounded-xs border border-input bg-background">
      <button
        type="button"
        disabled={disabled || quantity <= moq}
        onClick={() => onChange(quantity - 1)}
        aria-label={`Giảm số lượng ${productName}`}
        className="grid size-8 cursor-pointer place-items-center text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        <MinusIcon className="size-3.5" />
      </button>
      <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        disabled={disabled || quantity >= availableStock}
        onClick={() => onChange(quantity + 1)}
        aria-label={`Tăng số lượng ${productName}`}
        className="grid size-8 cursor-pointer place-items-center text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        <PlusIcon className="size-3.5" />
      </button>
    </div>
  )
}

