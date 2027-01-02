import { CreditCardIcon } from 'lucide-react'
import type { CheckoutReceiverForm } from '../../../types/cart.types'

export function VnpayPaymentCard({
  shippingAddress,
  form,
}: {
  shippingAddress: string
  form: CheckoutReceiverForm
}) {
  return (
    <section className="space-y-5 rounded-xl bg-card p-6 shadow-xs">
      <div>
        <h2 className="text-base font-semibold">Phương thức thanh toán</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Giao đến: {form.receiverName} ({form.receiverPhone}) —{' '}
          {shippingAddress}
        </p>
      </div>
      <div className="flex items-start gap-3.5 rounded-xl bg-primary-light/50 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <CreditCardIcon className="size-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">VNPay</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Sau khi đặt hàng, bạn sẽ được chuyển đến VNPay Sandbox để thanh
            toán.
          </p>
        </div>
      </div>
    </section>
  )
}
