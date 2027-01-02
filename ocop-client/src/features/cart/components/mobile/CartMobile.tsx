import { ShoppingBagIcon } from 'lucide-react'
import { Link } from 'react-router'

import { ListRowsSkeleton } from '@/components/skeletons'

import { useCartItems } from '../../hooks/useCartItems'
import { CartCircleCheckbox } from '../shared/items/CartCircleCheckbox'
import { CartGroupCard } from '../shared/items/CartGroupCard'
import { CartMobileStickyBar } from './CartMobileStickyBar'

// Trang Giỏ hàng dành riêng cho Mobile (/cart): tái sử dụng CartGroupCard + thanh Đặt hàng cố định đáy
export function CartMobile() {
  const {
    cart,
    isLoading,
    selectedIds,
    allSelected,
    selectedSummary,
    toggleAll,
    toggleItem,
    toggleGroup,
    updateItemQuantity,
    removeItem,
    removeSelected,
    proceedToCheckout,
  } = useCartItems()

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-3">
        <ListRowsSkeleton rows={3} showThumbnail />
      </div>
    )
  }

  if (cart.groups.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <ShoppingBagIcon className="size-7" />
        </span>
        <h1 className="text-base font-semibold text-foreground">
          Giỏ hàng của bạn đang trống
        </h1>
        <Link
          to="/products"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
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
      onToggleGroup={toggleGroup}
      onToggleItem={toggleItem}
      onUpdateQuantity={updateItemQuantity}
      onRemoveItem={removeItem}
    />
  ))

  return (
    <div className="mx-auto w-full max-w-lg space-y-3 px-3 pt-3 pb-32">
      <div className="rounded-xl bg-card px-3.5 py-3 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CartCircleCheckbox
              checked={allSelected}
              ariaLabel="Chọn tất cả sản phẩm trong giỏ hàng"
              onChange={toggleAll}
            />
            <span className="text-sm font-semibold text-foreground">
              Chọn tất cả ({cart.totalItems})
            </span>
          </div>

          <button
            type="button"
            disabled={selectedSummary.count === 0}
            onClick={removeSelected}
            className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-40"
          >
            Xóa đã chọn
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-card px-3.5 py-1 shadow-xs">
        {groupCards}
      </div>

      <CartMobileStickyBar
        selectedCount={selectedSummary.count}
        selectedCoopCount={selectedSummary.coopCount}
        selectedSubtotal={selectedSummary.subtotal}
        onProceedToCheckout={proceedToCheckout}
      />
    </div>
  )
}

