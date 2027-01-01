import { ShieldCheckIcon } from 'lucide-react'

import type { CheckoutQuote } from '@/features/orders/types/order.types'

interface CheckoutQuoteSummaryCardProps {
  quote: CheckoutQuote
  canSubmit: boolean
  onSubmitOrder: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Khối tóm tắt báo giá tách đơn theo từng Hợp tác xã & nút chuyển sang bước thanh toán
export function CheckoutQuoteSummaryCard({
  quote,
  canSubmit,
  onSubmitOrder,
}: CheckoutQuoteSummaryCardProps) {
  const subOrderRows = quote.subOrders.map((sub) => (
    <div
      key={sub.coopId}
      className="space-y-1.5 rounded-xl bg-muted/60 p-3.5 text-xs"
    >
      <p className="font-semibold text-foreground">{sub.cooperativeName}</p>
      <div className="flex justify-between text-muted-foreground">
        <span>Tiền hàng</span>
        <span className="tabular-nums">{formatPriceVnd(sub.subTotal)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>Phí vận chuyển</span>
        <span className="tabular-nums">{formatPriceVnd(sub.shippingFee)}</span>
      </div>
      <div className="flex justify-between border-t border-border pt-1 font-semibold text-foreground">
        <span>Tổng đơn con</span>
        <span className="text-primary tabular-nums">
          {formatPriceVnd(sub.totalAmount)}
        </span>
      </div>
    </div>
  ))

  return (
    <aside
      aria-label="Chi tiết báo giá tách đơn"
      className="space-y-5 rounded-xl bg-card p-6 shadow-xs"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Tách đơn theo HTX ({quote.subOrders.length})
        </h2>
        <span className="text-xs text-muted-foreground">
          Mã báo giá: {quote.quoteId}
        </span>
      </div>

      <div className="space-y-2.5">{subOrderRows}</div>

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
        disabled={!canSubmit}
        onClick={onSubmitOrder}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        Tiếp tục thanh toán
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheckIcon className="size-4 text-primary" />
        <span>Bảo vệ thanh toán Escrow 48h &amp; xuất kho FEFO</span>
      </p>
    </aside>
  )
}

