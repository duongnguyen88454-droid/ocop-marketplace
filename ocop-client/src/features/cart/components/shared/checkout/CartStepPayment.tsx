import { ArrowLeftIcon } from 'lucide-react'

import type { CheckoutQuote } from '@/features/orders/types/order.types'

import type { CheckoutReceiverForm } from '../../../hooks/useCheckoutFlow'
import type { PaymentMethodId } from '../../../types/cart.types'
import { PaymentMethodSelector } from './PaymentMethodSelector'
import { PaymentOrderSummary } from './PaymentOrderSummary'

interface CartStepPaymentProps {
  quote: CheckoutQuote
  form: CheckoutReceiverForm
  paymentMethod: PaymentMethodId
  onPaymentMethodChange: (method: PaymentMethodId) => void
  onBackToShipping: () => void
  onConfirmOrder: () => void
}

// Bước 2 của /checkout: Ghép khung chọn phương thức thanh toán và khung tổng quan đặt hàng
export function CartStepPayment({
  quote,
  form,
  paymentMethod,
  onPaymentMethodChange,
  onBackToShipping,
  onConfirmOrder,
}: CartStepPaymentProps) {
  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBackToShipping}
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeftIcon className="size-4" />
        <span>Quay lại thông tin nhận hàng</span>
      </button>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_360px]">
        <PaymentMethodSelector
          form={form}
          selectedMethod={paymentMethod}
          onChange={onPaymentMethodChange}
        />

        <PaymentOrderSummary quote={quote} onConfirmOrder={onConfirmOrder} />
      </div>
    </div>
  )
}
