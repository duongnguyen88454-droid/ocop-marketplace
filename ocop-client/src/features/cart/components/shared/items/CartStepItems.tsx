import { ShoppingBagIcon } from 'lucide-react'

import type { CartResponse } from '../../../types/cart.types'
import { CartGroupCard } from './CartGroupCard'

interface CartStepItemsProps {
  cart: CartResponse
  selectedIds: string[]
  selectedCount: number
  selectedSubtotal: number
  onToggleGroup: (coopId: string) => void
  onToggleItem: (itemId: string) => void
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void
  onRemoveItem: (itemId: string) => void
  onProceedToCheckout: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bước 1: Danh sách sản phẩm trong giỏ gom theo từng HTX + khung tạm tính bên phải
export function CartStepItems({
  cart,
  selectedIds,
  selectedCount,
  selectedSubtotal,
  onToggleGroup,
  onToggleItem,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartStepItemsProps) {
  if (cart.groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <ShoppingBagIcon className="size-7" />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          Giỏ hàng của bạn đang trống
        </h2>
      </div>
    )
  }

  const groupCards = cart.groups.map((group) => (
    <CartGroupCard
      key={group.coopId}
      group={group}
      selectedIds={selectedIds}
      onToggleGroup={onToggleGroup}
      onToggleItem={onToggleItem}
      onUpdateQuantity={onUpdateQuantity}
      onRemoveItem={onRemoveItem}
    />
  ))

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">{groupCards}</div>

      <aside
        aria-label="Tóm tắt giỏ hàng"
        className="sticky top-6 space-y-4 rounded-sm border border-border bg-card p-5 shadow-xs"
      >
        <h2 className="text-base font-semibold text-foreground">
          Tóm tắt đơn sỉ
        </h2>

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Số dòng sản phẩm đã chọn</span>
            <span className="font-medium text-foreground tabular-nums">
              {selectedCount} / {cart.totalItems}
            </span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Phí vận chuyển</span>
            <span className="text-xs text-muted-foreground">
              Tính ở bước tiếp theo
            </span>
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-foreground">
              Tạm tính
            </span>
            <span className="text-2xl font-bold text-primary tabular-nums">
              {formatPriceVnd(selectedSubtotal)}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onProceedToCheckout}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Tiến hành đặt hàng ({selectedCount})
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Đơn hàng đa HTX sẽ tự động tách theo từng Hợp tác xã ở bước xác nhận.
        </p>
      </aside>
    </div>
  )
}