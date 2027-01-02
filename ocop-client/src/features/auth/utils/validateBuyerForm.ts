import {
  isValidEmail,
  isValidVietnamPhone,
  isValidVietnamTaxCode,
} from '@/utils/validation'

import type { BuyerFormErrors, BuyerFormValues } from '../types/auth.types'

export const BUYER_FIELD_CLASS =
  'h-12 rounded-xl border-border/70 bg-muted/60 px-4 text-sm text-foreground placeholder:text-muted-foreground'

// Kiểm tra hợp lệ dữ liệu form đăng ký người mua
export const validateBuyerForm = (values: BuyerFormValues): BuyerFormErrors => {
  const errors: BuyerFormErrors = {}
  const fullName = values.fullName.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()
  const taxCode = values.taxCode.trim()
  const businessName = values.businessName.trim()
  const address = values.address.trim()

  if (!fullName) {
    errors.fullName = 'Vui lòng nhập họ và tên người đại diện.'
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Họ và tên cần từ 2 đến 120 ký tự.'
  }

  if (!email) {
    errors.email = 'Vui lòng nhập email đăng nhập.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Email không đúng định dạng.'
  }

  if (!values.password.trim()) {
    errors.password = 'Vui lòng nhập mật khẩu.'
  } else if (values.password.length < 8 || values.password.length > 128) {
    errors.password = 'Mật khẩu phải từ 8 đến 128 ký tự.'
  }

  if (!phone) {
    errors.phone = 'Vui lòng nhập số điện thoại liên hệ.'
  } else if (!isValidVietnamPhone(phone)) {
    errors.phone = 'Số điện thoại Việt Nam không hợp lệ (VD: 09xxxxxxxx).'
  }

  if (!taxCode) {
    errors.taxCode = 'Vui lòng nhập mã số thuế.'
  } else if (!isValidVietnamTaxCode(taxCode)) {
    errors.taxCode = 'Mã số thuế cần gồm 10 chữ số (hoặc dạng 10-3 chữ số).'
  }

  if (!businessName) {
    errors.businessName = 'Vui lòng nhập tên theo giấy phép kinh doanh.'
  } else if (businessName.length < 2 || businessName.length > 200) {
    errors.businessName = 'Tên doanh nghiệp cần từ 2 đến 200 ký tự.'
  }

  if (!address) {
    errors.address = 'Vui lòng nhập địa chỉ chi tiết mua hàng.'
  } else if (address.length < 5 || address.length > 300) {
    errors.address = 'Địa chỉ chi tiết cần từ 5 đến 300 ký tự.'
  }

  return errors
}
