import { MinusIcon, PlusIcon } from 'lucide-react'

interface CartQuantityControlProps {
  productName: string
  quantity: number
  moq: number
  availableStock: number
  disabled: boolean
  onChange: (nextQuantity: number) => void
}

// Bộ tăng/giảm số lượng sản phẩm dạng hộp nhẹ trong giỏ hàng (giới hạn trong khoảng MOQ..availableStock)
export function CartQuantityControl({
  productName,
  quantity,
  moq,
  availableStock,
  disabled,
  onChange,
}: CartQuantityControlProps) {
  return (
    <div className="inline-flex items-center rounded-lg bg-muted/60 px-1 py-0.5">
      <button
        type="button"
        disabled={disabled || quantity <= moq}
        onClick={() => onChange(quantity - 1)}
        aria-label={`Giảm số lượng ${productName}`}
        className="grid size-7 cursor-pointer place-items-center rounded-md text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35"
      >
        <MinusIcon className="size-3.5" />
      </button>
      <span className="min-w-9 text-center text-sm font-medium text-foreground tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        disabled={disabled || quantity >= availableStock}
        onClick={() => onChange(quantity + 1)}
        aria-label={`Tăng số lượng ${productName}`}
        className="grid size-7 cursor-pointer place-items-center rounded-md text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35"
      >
        <PlusIcon className="size-3.5" />
      </button>
    </div>
  )
}
