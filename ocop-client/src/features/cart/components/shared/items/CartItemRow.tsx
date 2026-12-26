import { AlertCircleIcon, Trash2Icon } from 'lucide-react'
import { Link } from 'react-router'

import type {
  CartItem,
  CartItemUnavailableReason,
} from '../../../types/cart.types'
import { CartCircleCheckbox } from './CartCircleCheckbox'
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

// Một dòng sản phẩm trong giỏ hàng: checkbox + ảnh + thông tin + nút xóa ở góc trên phải, bộ số lượng + thành tiền ở góc dưới phải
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
    <li className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          <div className="pt-1">
            <CartCircleCheckbox
              checked={isSelected}
              disabled={!item.isAvailable}
              ariaLabel={`Chọn ${item.productName}`}
              onChange={() => onToggle(item.itemId)}
            />
          </div>

          <div className="size-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted">
            {item.thumbnailUrl && (
              <img
                src={item.thumbnailUrl}
                alt={item.productName}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <Link
              to={`/products/${item.productId}`}
              className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              {item.productName}
            </Link>

            <p className="text-sm text-foreground tabular-nums">
              {item.unitPrice.toLocaleString('vi-VN')}đ/SP
            </p>

            <p className="text-xs text-muted-foreground tabular-nums">
              MOQ: {item.moq} · Kho: {item.availableStock}
            </p>

            {!item.isAvailable && warningText && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-destructive">
                <AlertCircleIcon className="size-3.5 shrink-0" />
                <span>{warningText}</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.itemId)}
          aria-label={`Xóa ${item.productName}`}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2Icon className="size-4" />
        </button>
      </div>

      <div className="flex items-center justify-end gap-5">
        <CartQuantityControl
          productName={item.productName}
          quantity={item.quantity}
          moq={item.moq}
          availableStock={item.availableStock}
          disabled={!item.isAvailable}
          onChange={(nextQty) => onUpdateQuantity(item.itemId, nextQty)}
        />

        <p className="min-w-28 text-right text-base font-bold text-foreground tabular-nums">
          {item.lineTotal.toLocaleString('vi-VN')}đ
        </p>
      </div>
    </li>
  )
}
