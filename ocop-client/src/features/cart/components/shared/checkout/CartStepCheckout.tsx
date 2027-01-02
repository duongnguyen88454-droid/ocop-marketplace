import { ArrowLeftIcon } from 'lucide-react'

import type { CheckoutQuote } from '@/features/orders/types/order.types'

import type { CheckoutReceiverForm } from '../../../types/cart.types'
import {
  hasCheckoutReceiverErrors,
  validateCheckoutReceiverForm,
} from '../../../utils/validateCheckoutForm'
import { CheckoutQuoteSummaryCard } from './CheckoutQuoteSummaryCard'
import { CheckoutReceiverFormCard } from './CheckoutReceiverFormCard'

interface CartStepCheckoutProps {
  quote: CheckoutQuote
  form: CheckoutReceiverForm
  onFormChange: (next: CheckoutReceiverForm) => void
  onBackToCart: () => void
  onSubmitOrder: () => void
}

// Bước 2: Thông tin người nhận & địa chỉ giao hàng + tóm tắt báo giá tách đơn theo từng HTX
export function CartStepCheckout({
  quote,
  form,
  onFormChange,
  onBackToCart,
  onSubmitOrder,
}: CartStepCheckoutProps) {
  const canSubmit = !hasCheckoutReceiverErrors(
    validateCheckoutReceiverForm(form, quote.shippingAddress),
  )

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
        <CheckoutReceiverFormCard
          form={form}
          shippingAddress={quote.shippingAddress}
          onFormChange={onFormChange}
        />
        <CheckoutQuoteSummaryCard
          quote={quote}
          canSubmit={canSubmit}
          onSubmitOrder={onSubmitOrder}
        />
      </div>
    </div>
  )
}
