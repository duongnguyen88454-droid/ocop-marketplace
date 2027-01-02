import { isValidVietnamPhone } from '@/utils/validation'

import type { CheckoutReceiverForm } from '../types/cart.types'

export const MAX_CHECKOUT_NOTE_LENGTH = 500

export interface CheckoutReceiverErrors {
  receiverName?: string
  receiverPhone?: string
  note?: string
  shippingAddress?: string
}

// Kiểm tra hợp lệ thông tin người nhận ở bước Checkout (tên, SĐT Việt Nam, địa chỉ, ghi chú)
export function validateCheckoutReceiverForm(
  form: CheckoutReceiverForm,
  shippingAddress: string,
): CheckoutReceiverErrors {
  const errors: CheckoutReceiverErrors = {}
  const receiverName = form.receiverName.trim()
  const receiverPhone = form.receiverPhone.trim()
  const note = form.note.trim()

  if (!receiverName) {
    errors.receiverName = 'Vui lòng nhập tên người nhận hàng.'
  } else if (receiverName.length < 2 || receiverName.length > 120) {
    errors.receiverName = 'Tên người nhận cần từ 2 đến 120 ký tự.'
  }

  if (!receiverPhone) {
    errors.receiverPhone = 'Vui lòng nhập số điện thoại nhận hàng.'
  } else if (!isValidVietnamPhone(receiverPhone)) {
    errors.receiverPhone =
      'Số điện thoại không hợp lệ (VD: 09xxxxxxxx hoặc +849xxxxxxxx).'
  }

  if (note.length > MAX_CHECKOUT_NOTE_LENGTH) {
    errors.note = `Ghi chú tối đa ${MAX_CHECKOUT_NOTE_LENGTH} ký tự.`
  }

  if (!shippingAddress.trim()) {
    errors.shippingAddress = 'Chưa có địa chỉ giao hàng của doanh nghiệp.'
  }

  return errors
}

export function hasCheckoutReceiverErrors(
  errors: CheckoutReceiverErrors,
): boolean {
  return Object.keys(errors).length > 0
}

