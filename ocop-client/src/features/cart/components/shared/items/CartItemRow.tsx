import { AlertCircleIcon, Trash2Icon } from 'lucide-react'
import { Link } from 'react-router'

import type {
  CartItem,
  CartItemUnavailableReason,
} from '../../../types/cart.types'
import { CartQuantityControl } from './CartQuantityControl'

const UNAVAILABLE_LABELS: Record<CartItemUnavailableReason, string> = {
  PRODUCT_UNAVAILABLE: 'Sản phẩm đã ngừng kinh doanh',
  COOPERATIVE_SUSPENDED: 'Hợp tác xã tạm ngưng hoạt động',
  OUT_OF_STOCK: 'Vượt quá tồn kho khả dụng',
  BELOW_MOQ: 'Chưa đạt số lượng đặt tối thiểu (MOQ)',
}

interface CartItemRowProps {
  item: CartItem
  isSelected: boolean
  onToggle: (itemId: string) => void
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void
  onRemove: (itemId: string) => void
}

// Một dòng sản phẩm trong giỏ hàng (checkbox, ảnh, thông tin, cảnh báo, số lượng, thành tiền, nút xóa)
export function CartItemRow({
  item,
  isSelected,
  onToggle,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const warningText = item.unavailableReason
    ? UNAVAILABLE_LABELS[item.unavailableReason]
    : null

  return (
    <li className="flex flex-col gap-4 border-t border-border p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          type="checkbox"
          checked={isSelected}
          disabled={!item.isAvailable}
          onChange={() => onToggle(item.itemId)}
          aria-label={`Chọn ${item.productName}`}
          className="mt-1 size-4 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-40"
        />

        <div className="size-16 shrink-0 overflow-hidden rounded-xs border border-border bg-muted">
          {item.thumbnailUrl && (
            <img
              src={item.thumbnailUrl}
              alt={item.productName}
              className="size-full object-cover"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Link
            to={`/products/${item.productId}`}
            className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            {item.productName}
          </Link>

          <p className="mt-1 text-xs text-muted-foreground">
            Đơn giá: {item.unitPrice.toLocaleString('vi-VN')}đ/SP · MOQ:{' '}
            {item.moq} SP · Kho: {item.availableStock} SP
          </p>

          {!item.isAvailable && warningText && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-destructive">
              <AlertCircleIcon className="size-3.5 shrink-0" />
              <span>{warningText}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <CartQuantityControl
          productName={item.productName}
          quantity={item.quantity}
          moq={item.moq}
          availableStock={item.availableStock}
          disabled={!item.isAvailable}
          onChange={(nextQty) => onUpdateQuantity(item.itemId, nextQty)}
        />

        <p className="min-w-24 text-right text-sm font-bold text-primary tabular-nums">
          {item.lineTotal.toLocaleString('vi-VN')}đ
        </p>

        <button
          type="button"
          onClick={() => onRemove(item.itemId)}
          aria-label={`Xóa ${item.productName}`}
          className="grid size-8 cursor-pointer place-items-center rounded-xs border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>
    </li>
  )
}

