import { ArrowLeftIcon, ShieldCheckIcon } from 'lucide-react'

import type { CheckoutQuote } from '@/features/orders/types/order.types'

import type { CheckoutReceiverForm } from '../../../hooks/useCartFlow'

interface CartStepCheckoutProps {
  quote: CheckoutQuote
  form: CheckoutReceiverForm
  onFormChange: (next: CheckoutReceiverForm) => void
  onBackToCart: () => void
  onSubmitOrder: () => void
}

function formatPriceVnd(amount: number) {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Bước 2: Thông tin người nhận & địa chỉ giao hàng + tóm tắt báo giá tách đơn theo từng HTX
export function CartStepCheckout({
  quote,
  form,
  onFormChange,
  onBackToCart,
  onSubmitOrder,
}: CartStepCheckoutProps) {
  const canSubmit =
    form.receiverName.trim().length > 0 &&
    form.receiverPhone.trim().length > 0 &&
    form.shippingAddress.trim().length > 0

  const setField =
    (key: keyof CheckoutReceiverForm) => (value: string) =>
      onFormChange({ ...form, [key]: value })

  const subOrderRows = quote.subOrders.map((sub) => (
    <div
      key={sub.coopId}
      className="space-y-1 rounded-xl border border-border bg-muted/30 p-3 text-xs"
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
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeftIcon className="size-4" />
        <span>Quay lại giỏ hàng</span>
      </button>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-foreground">
            Thông tin nhận hàng
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Tên người nhận *
              </span>
              <input
                type="text"
                value={form.receiverName}
                onChange={(e) => setField('receiverName')(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Số điện thoại nhận hàng *
              </span>
              <input
                type="tel"
                value={form.receiverPhone}
                onChange={(e) => setField('receiverPhone')(e.target.value)}
                placeholder="09xxxxxxxx"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Tỉnh / Thành phố *
              </span>
              <input
                type="text"
                value={form.provinceCode}
                onChange={(e) => setField('provinceCode')(e.target.value)}
                placeholder="TP. Hồ Chí Minh"
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Địa chỉ giao hàng chi tiết *
              </span>
              <input
                type="text"
                value={form.shippingAddress}
                onChange={(e) => setField('shippingAddress')(e.target.value)}
                placeholder="Số nhà, đường, phường/xã..."
                className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Ghi chú cho Hợp tác xã (tùy chọn)
            </span>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => setField('note')(e.target.value)}
              placeholder="Yêu cầu giờ giao hàng, xuất hóa đơn VAT..."
              className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        </div>

        <aside
          aria-label="Chi tiết báo giá tách đơn"
          className="space-y-4 rounded-2xl border border-border bg-card p-5"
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
              <span className="font-semibold text-foreground">
                Tổng thanh toán
              </span>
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
            Xác nhận đặt hàng
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheckIcon className="size-4 text-primary" />
            <span>Bảo vệ thanh toán Escrow 48h &amp; xuất kho FEFO</span>
          </p>
        </aside>
      </div>
    </div>
  )
}

