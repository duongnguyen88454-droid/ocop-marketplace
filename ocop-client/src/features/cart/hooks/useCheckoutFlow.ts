import { useEffect, useState } from 'react'
import { defineStepper } from '@stepperize/react'
import toast from 'react-hot-toast'
import { useLocation, useNavigate } from 'react-router'

import type {
  CartResponse,
  PaymentMethodId,
} from '@/features/cart/types/cart.types'
import { createOrder, previewCheckout } from '@/features/orders/api/ordersApi'
import type {
  CheckoutQuote,
  MasterOrder,
} from '@/features/orders/types/order.types'
import { trackEvent } from '@/features/analytics'
import { getApiErrorMessage } from '@/utils/apiError'

import { getCart } from '../api/cartApi'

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

export interface CheckoutReceiverForm {
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  provinceCode: string
  note: string
}

interface CheckoutRouteState {
  cart?: CartResponse
  selectedIds?: string[]
}

const DEFAULT_RECEIVER_FORM: CheckoutReceiverForm = {
  receiverName: '',
  receiverPhone: '',
  shippingAddress: '',
  provinceCode: '',
  note: '',
}

// Hook quản lý trang Thanh toán (/checkout) 3 bước nối trực tiếp API #14 (preview) & #15 (createOrder)
export function useCheckoutFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = (location.state as CheckoutRouteState | null) ?? null

  const stepper = checkoutStepper.useStepper({ linear: true })

  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState(true)
  const [quoteError, setQuoteError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [receiverForm, setReceiverForm] = useState<CheckoutReceiverForm>(
    DEFAULT_RECEIVER_FORM,
  )
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>('BANK_TRANSFER_ESCROW')
  const [createdOrder, setCreatedOrder] = useState<MasterOrder | null>(null)

  useEffect(() => {
    let active = true

    const loadPreview = async () => {
      try {
        let itemIds = routeState?.selectedIds ?? []
        if (itemIds.length === 0) {
          const currentCart = routeState?.cart ?? (await getCart())
          itemIds = currentCart.groups
            .flatMap((group) => group.items)
            .filter((item) => item.isAvailable)
            .map((item) => item.itemId)
        }

        if (itemIds.length === 0) {
          if (active) {
            setQuoteError('Không có sản phẩm khả dụng trong giỏ hàng để đặt')
          }
          return
        }

        const preview = await previewCheckout({ cartItemIds: itemIds })
        if (!active) return

        setQuote(preview)
        trackEvent({
          eventType: 'CHECKOUT_START',
          metadata: {
            itemCount: itemIds.length,
            totalAmount: preview.totalAmount,
          },
        })
        setReceiverForm((prev) => ({
          ...prev,
          shippingAddress: prev.shippingAddress || preview.shippingAddress,
          provinceCode: prev.provinceCode || (preview.provinceCode ?? ''),
        }))
      } catch (err) {
        if (active) {
          setQuoteError(
            getApiErrorMessage(err, 'Không thể tính báo giá đơn hàng'),
          )
        }
      } finally {
        if (active) setIsLoadingQuote(false)
      }
    }

    void loadPreview()
    return () => {
      active = false
    }
  }, [routeState])

  const goBackToCart = () => {
    void navigate('/cart')
  }

  const goToPayment = () => {
    if (!receiverForm.receiverName.trim() || !receiverForm.receiverPhone.trim()) {
      toast.error('Vui lòng nhập đầy đủ tên và số điện thoại người nhận')
      return
    }
    void stepper.next()
  }

  const goBackToShipping = () => {
    void stepper.goTo('shipping')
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
    goBackToCart,
    goToPayment,
    goBackToShipping,
    submitOrder,
  }
}
