import { useMemo, useState } from 'react'

import type { CartResponse } from '@/features/cart/types/cart.types'
import type {
  CheckoutQuote,
  MasterOrder,
  SubOrder,
} from '@/features/orders/types/order.types'
import { buildMockCheckoutQuote, MOCK_CART_RESPONSE } from '@/mocks'

export type CartFlowStep = 1 | 2 | 3

export interface CheckoutReceiverForm {
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  provinceCode: string
  note: string
}

const DEFAULT_RECEIVER_FORM: CheckoutReceiverForm = {
  receiverName: 'Nguyễn Minh Tuấn',
  receiverPhone: '0912345678',
  shippingAddress: '128 Nguyễn Thị Minh Khai, Quận 3',
  provinceCode: 'TP. Hồ Chí Minh',
  note: '',
}

function recalculateCart(groups: CartResponse['groups']): CartResponse {
  const nonEmptyGroups = groups
    .filter((group) => group.items.length > 0)
    .map((group) => ({
      ...group,
      subtotal: group.items
        .filter((item) => item.isAvailable)
        .reduce((sum, item) => sum + item.lineTotal, 0),
    }))

  const totalItems = nonEmptyGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  )
  const estimatedSubtotal = nonEmptyGroups.reduce(
    (sum, group) => sum + group.subtotal,
    0,
  )

  return {
    groups: nonEmptyGroups,
    totalItems,
    estimatedSubtotal,
  }
}

// Hook quản lý toàn bộ luồng 3 bước: Giỏ hàng -> Xác nhận đặt hàng -> Hoàn tất (sau này nối 4 API /cart + /checkout/preview + /orders)
export function useCartFlow() {
  const [step, setStep] = useState<CartFlowStep>(1)
  const [cart, setCart] = useState<CartResponse>(MOCK_CART_RESPONSE)
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    MOCK_CART_RESPONSE.groups
      .flatMap((group) => group.items)
      .filter((item) => item.isAvailable)
      .map((item) => item.itemId),
  )
  const [receiverForm, setReceiverForm] = useState<CheckoutReceiverForm>(
    DEFAULT_RECEIVER_FORM,
  )
  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [createdOrder, setCreatedOrder] = useState<MasterOrder | null>(null)

  const selectedSummary = useMemo(() => {
    const selectedSet = new Set(selectedIds)
    let count = 0
    let subtotal = 0

    for (const group of cart.groups) {
      for (const item of group.items) {
        if (item.isAvailable && selectedSet.has(item.itemId)) {
          count += 1
          subtotal += item.lineTotal
        }
      }
    }

    return { count, subtotal }
  }, [cart.groups, selectedIds])

  const toggleItem = (itemId: string) => {
    setSelectedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    )
  }

  const toggleGroup = (coopId: string) => {
    const group = cart.groups.find((g) => g.coopId === coopId)
    if (!group) return

    const availableIds = group.items
      .filter((item) => item.isAvailable)
      .map((item) => item.itemId)
    const allSelected =
      availableIds.length > 0 &&
      availableIds.every((id) => selectedIds.includes(id))

    setSelectedIds((prev) => {
      if (allSelected) {
        return prev.filter((id) => !availableIds.includes(id))
      }
      return Array.from(new Set([...prev, ...availableIds]))
    })
  }

  const updateItemQuantity = (itemId: string, nextQuantity: number) => {
    setCart((prev) => {
      const nextGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.map((item) => {
          if (item.itemId !== itemId) return item
          const clamped = Math.min(
            item.availableStock,
            Math.max(item.moq, Math.floor(nextQuantity) || item.moq),
          )
          return {
            ...item,
            quantity: clamped,
            lineTotal: item.unitPrice * clamped,
          }
        }),
      }))
      return recalculateCart(nextGroups)
    })
  }

  const removeItem = (itemId: string) => {
    setCart((prev) => {
      const nextGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.itemId !== itemId),
      }))
      return recalculateCart(nextGroups)
    })
    setSelectedIds((prev) => prev.filter((id) => id !== itemId))
  }

  const proceedToCheckout = () => {
    if (selectedSummary.count === 0) return
    const nextQuote = buildMockCheckoutQuote(cart, selectedIds)
    setQuote(nextQuote)
    setStep(2)
  }

  const submitOrder = () => {
    if (!quote) return

    const selectedSet = new Set(selectedIds)
    const subOrders: SubOrder[] = quote.subOrders.map((qSub, index) => {
      const sourceGroup = cart.groups.find((g) => g.coopId === qSub.coopId)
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
      paymentStatus: 'UNPAID',
      totalAmount: quote.totalAmount,
      createdAt: new Date().toISOString(),
      subOrders,
    })

    // Xóa các món vừa đặt khỏi giỏ hàng (khớp hành vi POST /api/v1/orders)
    setCart((prev) => {
      const remainingGroups = prev.groups.map((group) => ({
        ...group,
        items: group.items.filter((item) => !selectedSet.has(item.itemId)),
      }))
      return recalculateCart(remainingGroups)
    })
    setSelectedIds([])
    setStep(3)
  }

  return {
    step,
    cart,
    selectedIds,
    selectedSummary,
    receiverForm,
    quote,
    createdOrder,
    setStep,
    setReceiverForm,
    toggleItem,
    toggleGroup,
    updateItemQuantity,
    removeItem,
    proceedToCheckout,
    submitOrder,
  }
}

