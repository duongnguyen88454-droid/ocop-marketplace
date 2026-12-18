import type { BuyerFormErrors, BuyerFormValues } from '../types/auth.types'

export const BUYER_FIELD_CLASS =
  'h-12 rounded-xl border-border/70 bg-muted/60 px-4 text-sm text-foreground placeholder:text-muted-foreground'

// Kiểm tra hợp lệ dữ liệu form đăng ký người mua
export const validateBuyerForm = (values: BuyerFormValues): BuyerFormErrors => {
  const errors: BuyerFormErrors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Vui lòng nhập họ và tên người đại diện.'
  }
  if (!values.email.trim()) {
    errors.email = 'Vui lòng nhập email đăng nhập.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Email không đúng định dạng.'
  }
  if (!values.password) {
    errors.password = 'Vui lòng nhập mật khẩu.'
  } else if (values.password.length < 8) {
    errors.password = 'Mật khẩu phải có ít nhất 8 ký tự.'
  }
  if (!values.phone.trim()) {
    errors.phone = 'Vui lòng nhập số điện thoại liên hệ.'
  }
  if (!values.taxCode.trim()) {
    errors.taxCode = 'Vui lòng nhập mã số thuế.'
  }
  if (!values.businessName.trim()) {
    errors.businessName = 'Vui lòng nhập tên theo giấy phép kinh doanh.'
  }
  if (!values.address.trim()) {
    errors.address = 'Vui lòng nhập địa chỉ chi tiết mua hàng.'
  }

  return errors
}
