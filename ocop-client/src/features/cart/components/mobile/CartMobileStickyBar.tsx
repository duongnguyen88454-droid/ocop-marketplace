interface CartMobileStickyBarProps {
  selectedCount: number
  selectedCoopCount: number
  selectedSubtotal: number
  onProceedToCheckout: () => void
}

// Thanh cố định đáy màn hình Giỏ hàng Mobile đồng bộ layout 2 hàng thoáng với ProductMobileStickyBar
export function CartMobileStickyBar({
  selectedCount,
  selectedCoopCount,
  selectedSubtotal,
  onProceedToCheckout,
}: CartMobileStickyBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-card px-3.5 py-3 shadow-sm">
      <div className="mx-auto max-w-lg space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground tabular-nums">
              {selectedCount}
            </span>{' '}
            sản phẩm
            {selectedCoopCount > 0 ? ` · ${selectedCoopCount} HTX` : ''}
          </div>

          <div className="text-right">
            <span className="block text-[11px] leading-none text-muted-foreground">
              Tạm tính
            </span>
            <p className="mt-1 text-base leading-none font-bold text-primary tabular-nums">
              {selectedSubtotal.toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={selectedCount === 0}
          onClick={onProceedToCheckout}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors active:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Đặt hàng ({selectedCount})
        </button>
      </div>
    </div>
  )
}
