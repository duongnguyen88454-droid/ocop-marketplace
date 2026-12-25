import { InfoIcon, ShoppingBagIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { CartResponse } from '../../../types/cart.types'
import { CartCircleCheckbox } from './CartCircleCheckbox'
import { CartGroupCard } from './CartGroupCard'

interface CartStepItemsProps {
  cart: CartResponse
  selectedIds: string[]
  allSelected: boolean
  selectedCount: number
  selectedCoopCount: number
  selectedSubtotal: number
  onToggleAll: () => void
  onToggleGroup: (coopId: string) => void
  onToggleItem: (itemId: string) => void
  onUpdateQuantity: (itemId: string, nextQuantity: number) => void
  onRemoveItem: (itemId: string) => void
  onRemoveSelected: () => void
  onProceedToCheckout: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Danh sách sản phẩm trong giỏ gom theo từng HTX + cột tóm tắt đơn hàng bên phải
export function CartStepItems({
  cart,
  selectedIds,
  allSelected,
  selectedCount,
  selectedCoopCount,
  selectedSubtotal,
  onToggleAll,
  onToggleGroup,
  onToggleItem,
  onUpdateQuantity,
  onRemoveItem,
  onRemoveSelected,
  onProceedToCheckout,
}: CartStepItemsProps) {
  if (cart.groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <ShoppingBagIcon className="size-7" />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          Giỏ hàng của bạn đang trống
        </h2>
        <Link
          to="/products"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Tiếp tục mua sắm
        </Link>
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
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <CartCircleCheckbox
              checked={allSelected}
              ariaLabel="Chọn tất cả sản phẩm trong giỏ hàng"
              onChange={onToggleAll}
            />
            <span className="text-sm font-medium text-foreground">
              Chọn tất cả ({cart.totalItems})
            </span>
          </div>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onRemoveSelected}
            className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
          >
            Xóa đã chọn
          </button>
        </div>

        <div>{groupCards}</div>
      </div>

      <aside aria-label="Tóm tắt đơn hàng" className="sticky top-6 lg:pl-2">
        <h2 className="text-lg font-bold text-foreground">Tóm tắt đơn hàng</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {selectedCount} sản phẩm từ {selectedCoopCount} HTX
        </p>

        <div className="my-4 border-b border-border" />

        <div className="space-y-4">
          <div>
            <p className="text-xs text-muted-foreground">Tiền hàng</p>
            <p className="mt-1 text-base font-bold text-foreground tabular-nums">
              {formatPriceVnd(selectedSubtotal)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Phí vận chuyển</p>
            <p className="mt-1 text-sm text-foreground">
              Tính ở bước tiếp theo
            </p>
          </div>
        </div>

        <div className="my-4 border-b border-border" />

        <div>
          <p className="text-xs text-muted-foreground">Tạm tính</p>
          <p className="mt-1 text-2xl font-bold text-foreground tabular-nums">
            {formatPriceVnd(selectedSubtotal)}
          </p>
        </div>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onProceedToCheckout}
          className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Đặt hàng ({selectedCount})
        </button>

        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <InfoIcon className="mt-0.5 size-3.5 shrink-0" />
          <span>Đơn hàng được tách theo từng HTX.</span>
        </p>
      </aside>
    </div>
  )
}
