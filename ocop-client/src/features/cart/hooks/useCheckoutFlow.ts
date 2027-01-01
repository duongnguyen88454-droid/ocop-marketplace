import { useCallback, useState } from 'react'
import { defineStepper } from '@stepperize/react'
import toast from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router'

import { trackEvent } from '@/features/analytics'
import { createOrder } from '@/features/orders/api/ordersApi'
import type { MasterOrder } from '@/features/orders/types/order.types'
import { getApiErrorMessage } from '@/utils/apiError'

import type {
  CheckoutReceiverForm,
  CheckoutRouteState,
  PaymentMethodId,
} from '../types/cart.types'
import { useCheckoutQuote } from './useCheckoutQuote'

export const checkoutStepper = defineStepper(
  [
    { id: 'shipping', title: 'Thông tin nhận hàng' },
    { id: 'payment', title: 'Thanh toán' },
    { id: 'confirmed', title: 'Hoàn tất' },
  ],
  { linear: true },
)

export type CheckoutStepper = ReturnType<typeof checkoutStepper.useStepper>
export type CheckoutStepId = CheckoutStepper['current']['id']

const DEFAULT_RECEIVER_FORM: CheckoutReceiverForm = {
  receiverName: '',
  receiverPhone: '',
  shippingAddress: '',
  provinceCode: '',
  note: '',
}

// Hook điều phối quy trình thanh toán 3 bước (tách tải báo giá sang useCheckoutQuote)
export function useCheckoutFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = (location.state as CheckoutRouteState | null) ?? null

  const stepper = checkoutStepper.useStepper({ linear: true })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [receiverForm, setReceiverForm] = useState<CheckoutReceiverForm>(
    DEFAULT_RECEIVER_FORM,
  )
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>('BANK_TRANSFER_ESCROW')
  const [createdOrder, setCreatedOrder] = useState<MasterOrder | null>(null)

  const handleHydrateAddress = useCallback(
    (address: string, provinceCode: string) => {
      setReceiverForm((prev) => ({
        ...prev,
        shippingAddress: prev.shippingAddress || address,
        provinceCode: prev.provinceCode || provinceCode,
      }))
    },
    [],
  )

  const { quote, isLoadingQuote, quoteError } = useCheckoutQuote(
    routeState,
    handleHydrateAddress,
  )

  const goToPayment = () => {
    if (!receiverForm.receiverName.trim() || !receiverForm.receiverPhone.trim()) {
      toast.error('Vui lòng nhập đầy đủ tên và số điện thoại người nhận')
      return
    }
    void stepper.next()
  }

  const submitOrder = () => {
    if (!quote || isSubmitting) return

    setIsSubmitting(true)
    const idempotencyKey =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`

    void createOrder(
      {
        quoteId: quote.quoteId,
        receiverName: receiverForm.receiverName.trim(),
        receiverPhone: receiverForm.receiverPhone.trim(),
        note: receiverForm.note.trim() || undefined,
      },
      idempotencyKey,
    )
      .then((order) => {
        setCreatedOrder(order)
        trackEvent(
          {
            eventType: 'ORDER_COMPLETE',
            orderId: order.id,
            metadata: {
              orderCode: order.orderCode,
              totalAmount: order.totalAmount,
            },
          },
          { immediate: true },
        )
        toast.success(`Đặt hàng thành công (${order.orderCode})`)
        void stepper.next()
      })
      .catch((err: unknown) => {
        toast.error(getApiErrorMessage(err, 'Không thể tạo đơn hàng'))
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  return {
    stepper,
    quote,
    isLoadingQuote,
    quoteError,
    isSubmitting,
    receiverForm,
    paymentMethod,
    createdOrder,
    setReceiverForm,
    setPaymentMethod,
    goBackToCart: () => void navigate('/cart'),
    goToPayment,
    goBackToShipping: () => void stepper.goTo('shipping'),
    submitOrder,
  }
}
