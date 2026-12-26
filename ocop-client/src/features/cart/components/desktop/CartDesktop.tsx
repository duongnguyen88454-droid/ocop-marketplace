import { ArrowLeftIcon } from 'lucide-react'
import { Link } from 'react-router'

import { ListRowsSkeleton } from '@/components/skeletons'

import { useCartItems } from '../../hooks/useCartItems'
import { CartStepItems } from '../shared'

// Trang Giỏ hàng (/cart): hiển thị sản phẩm hiện có trong giỏ hàng và chuyển sang /checkout khi đặt hàng
export function CartDesktop() {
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

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-5">
      <div className="rounded-xl bg-card p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Giỏ hàng
            </h1>
            <span className="text-sm text-muted-foreground">
              ({cart.totalItems})
            </span>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeftIcon className="size-4" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>

        {isLoading ? (
          <ListRowsSkeleton rows={3} showThumbnail showSidebar />
        ) : (
          <CartStepItems
            cart={cart}
            selectedIds={selectedIds}
            allSelected={allSelected}
            selectedCount={selectedSummary.count}
            selectedCoopCount={selectedSummary.coopCount}
            selectedSubtotal={selectedSummary.subtotal}
            onToggleAll={toggleAll}
            onToggleGroup={toggleGroup}
            onToggleItem={toggleItem}
            onUpdateQuantity={updateItemQuantity}
            onRemoveItem={removeItem}
            onRemoveSelected={removeSelected}
            onProceedToCheckout={proceedToCheckout}
          />
        )}
      </div>
    </div>
  )
}
