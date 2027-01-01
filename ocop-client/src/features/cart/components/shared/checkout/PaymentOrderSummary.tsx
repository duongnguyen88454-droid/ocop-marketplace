import { ShieldCheckIcon } from 'lucide-react'

import type { CheckoutQuote } from '@/features/orders/types/order.types'

interface PaymentOrderSummaryProps {
  quote: CheckoutQuote
  onConfirmOrder: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Khung tổng quan thanh toán theo từng HTX + nút xác nhận đặt hàng
export function PaymentOrderSummary({
  quote,
  onConfirmOrder,
}: PaymentOrderSummaryProps) {
  const subOrderRows = quote.subOrders.map((sub) => (
    <div
      key={sub.coopId}
      className="flex items-center justify-between gap-2 text-xs"
    >
      <span className="truncate text-muted-foreground">
        {sub.cooperativeName}
      </span>
      <span className="shrink-0 font-medium text-foreground tabular-nums">
        {formatPriceVnd(sub.totalAmount)}
      </span>
    </div>
  ))

  return (
    <aside
      aria-label="Xác nhận thanh toán"
      className="space-y-5 rounded-xl bg-card p-6 shadow-xs"
    >
      <h2 className="text-base font-semibold text-foreground">
        Tổng quan thanh toán
      </h2>

      <div className="space-y-2">{subOrderRows}</div>

      <div className="space-y-1.5 border-t border-border pt-3 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Tổng tiền hàng</span>
          <span className="font-medium text-foreground tabular-nums">
            {formatPriceVnd(quote.subTotal)}
          </span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Tổng phí vận chuyển</span>
          <span className="font-medium text-foreground tabular-nums">
            {formatPriceVnd(quote.shippingFee)}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <span className="font-semibold text-foreground">Tổng thanh toán</span>
          <span className="text-2xl font-bold text-primary tabular-nums">
            {formatPriceVnd(quote.totalAmount)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onConfirmOrder}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        Đặt hàng và thanh toán
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheckIcon className="size-4 text-primary" />
        <span>Bạn có 48 giờ để khiếu nại sau khi giao hàng.</span>
      </p>
    </aside>
  )
}
