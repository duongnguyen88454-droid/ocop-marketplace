import { useMemo, useState } from 'react'
import { defineStepper } from '@stepperize/react'
import { useLocation, useNavigate } from 'react-router'

import type {
  CartResponse,
  PaymentMethodId,
} from '@/features/cart/types/cart.types'
import type { MasterOrder, SubOrder } from '@/features/orders/types/order.types'
import { buildMockCheckoutQuote, MOCK_CART_RESPONSE } from '@/mocks'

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
  receiverName: 'Nguyễn Minh Tuấn',
  receiverPhone: '0912345678',
  shippingAddress: '128 Nguyễn Thị Minh Khai, Quận 3',
  provinceCode: 'TP. Hồ Chí Minh',
  note: '',
}

// Hook quản lý riêng trang Thanh toán (/checkout) gồm 3 bước qua @stepperize/react
export function useCheckoutFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = (location.state as CheckoutRouteState | null) ?? null

  const stepper = checkoutStepper.useStepper({ linear: true })

  const sourceCart = routeState?.cart ?? MOCK_CART_RESPONSE
  const sourceSelectedIds = useMemo(
    () =>
      routeState?.selectedIds && routeState.selectedIds.length > 0
        ? routeState.selectedIds
        : sourceCart.groups
            .flatMap((group) => group.items)
            .filter((item) => item.isAvailable)
            .map((item) => item.itemId),
    [routeState, sourceCart.groups],
  )

  const quote = useMemo(
    () => buildMockCheckoutQuote(sourceCart, sourceSelectedIds),
    [sourceCart, sourceSelectedIds],
  )

  const [receiverForm, setReceiverForm] = useState<CheckoutReceiverForm>(
    DEFAULT_RECEIVER_FORM,
  )
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>('BANK_TRANSFER_ESCROW')
  const [createdOrder, setCreatedOrder] = useState<MasterOrder | null>(null)

  const goBackToCart = () => {
    void navigate('/cart')
  }

  const goToPayment = () => {
    void stepper.next()
  }

  const goBackToShipping = () => {
    void stepper.goTo('shipping')
  }

  const submitOrder = () => {
    const selectedSet = new Set(sourceSelectedIds)
    const subOrders: SubOrder[] = quote.subOrders.map((qSub, index) => {
      const sourceGroup = sourceCart.groups.find(
        (g) => g.coopId === qSub.coopId,
      )
      const pickedItems = (sourceGroup?.items ?? []).filter(
        (item) => item.isAvailable && selectedSet.has(item.itemId),
      )

      return {
        id: `SUB-${Date.now().toString().slice(-5)}-${index + 1}`,
        coopId: qSub.coopId,
        cooperativeName: qSub.cooperativeName,
        orderStatus: 'PENDING',
        shippingMethod: 'STANDARD_3PL',
        subTotal: qSub.subTotal,
        shippingFee: qSub.shippingFee,
        trackingCode: null,
        rejectReason: null,
        deliveredAt: null,
        items: pickedItems.map((item) => ({
          productId: item.productId,
          batchId: `batch-${item.productId}`,
          batchCode: `LOT-20261224-${item.productId.toUpperCase()}`,
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
      }
    })

    setCreatedOrder({
      id: `ORD-${Date.now().toString().slice(-6)}`,
      paymentStatus:
        paymentMethod === 'COD' ? 'UNPAID' : 'UNPAID',
      totalAmount: quote.totalAmount,
      createdAt: new Date().toISOString(),
      subOrders,
    })

    void stepper.next()
  }

  return {
    stepper,
    quote,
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
