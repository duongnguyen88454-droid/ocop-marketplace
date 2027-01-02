import { useRef, useState } from 'react'
import { defineStepper } from '@stepperize/react'
import toast from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router'

import { useAppDispatch } from '@/app/store/hooks'
import { setCartItemCount } from '../cartSlice'
import { getCart } from '../api/cartApi'
import { createOrder } from '@/features/orders/api/ordersApi'
import { startPayment } from '@/features/payments/utils/startPayment'
import { getApiErrorMessage } from '@/utils/apiError'

import type {
  CheckoutReceiverForm,
  CheckoutRouteState,
} from '../types/cart.types'
import { validateCheckoutReceiverForm } from '../utils/validateCheckoutForm'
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
  const submitting = useRef(false)
  const dispatch = useAppDispatch()

  const { quote, isLoadingQuote, quoteError } = useCheckoutQuote(routeState)

  const goToPayment = () => {
    const errors = validateCheckoutReceiverForm(
      receiverForm,
      quote?.shippingAddress ?? '',
    )
    const firstError = Object.values(errors).find(Boolean)
    if (firstError) {
      toast.error(firstError)
      return
    }
    void stepper.next()
  }

  const submitOrder = async () => {
    if (!quote || submitting.current) return
    submitting.current = true
    setIsSubmitting(true)
    try {
      // Một báo giá chỉ tạo một đơn, kể cả khi thử lại sau lỗi mạng.
      const order = await createOrder(
        {
          quoteId: quote.quoteId,
          receiverName: receiverForm.receiverName.trim(),
          receiverPhone: receiverForm.receiverPhone.trim(),
          note: receiverForm.note.trim() || undefined,
        },
        quote.quoteId,
      )
      void getCart()
        .then((cart) => dispatch(setCartItemCount(cart.totalItems)))
        .catch(() => toast.error('Chưa cập nhật được số lượng trong giỏ hàng'))
      try {
        await startPayment(order.id)
        return
      } catch (error) {
        toast.error(
          getApiErrorMessage(
            error,
            'Đã tạo đơn. Vui lòng kiểm tra phiên thanh toán.',
          ),
        )
      }
      void navigate('/checkout/payment/' + order.id, { replace: true })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tạo đơn hàng'))
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return {
    stepper,
    quote,
    isLoadingQuote,
    quoteError,
    isSubmitting,
    receiverForm,
    setReceiverForm,
    goBackToCart: () => void navigate('/cart'),
    goToPayment,
    goBackToShipping: () => void stepper.goTo('shipping'),
    submitOrder,
  }
}
