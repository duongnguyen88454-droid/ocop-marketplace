import { isValidProvinceCodeV2 } from '@/constants/vietnamProvinces'
import {
  isValidEmail,
  isValidImageUrl,
  isValidVietnamPhone,
} from '@/utils/validation'

import type { HtxFormErrors, HtxFormValues } from '../types/auth.types'

export const HTX_FIELD_CLASS =
  'h-12 rounded-xl border-border/70 bg-muted/60 px-4 text-sm text-foreground placeholder:text-muted-foreground'

// Kiểm tra hợp lệ dữ liệu form đăng ký hợp tác xã
export const validateHtxForm = (values: HtxFormValues): HtxFormErrors => {
  const errors: HtxFormErrors = {}
  const fullName = values.fullName.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()
  const cooperativeName = values.cooperativeName.trim()
  const provinceCode = values.provinceCode.trim()
  const businessLicenseUrl = values.businessLicenseUrl.trim()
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

  if (!cooperativeName) {
    errors.cooperativeName = 'Vui lòng nhập tên hợp tác xã.'
  } else if (cooperativeName.length < 2 || cooperativeName.length > 200) {
    errors.cooperativeName = 'Tên hợp tác xã cần từ 2 đến 200 ký tự.'
  }

  if (!provinceCode) {
    errors.provinceCode = 'Vui lòng chọn tỉnh/thành phố.'
  } else if (!isValidProvinceCodeV2(provinceCode)) {
    errors.provinceCode = 'Tỉnh/thành phố không hợp lệ.'
  }

  if (!businessLicenseUrl) {
    errors.businessLicenseUrl = 'Vui lòng tải lên ảnh giấy phép kinh doanh.'
  } else if (!isValidImageUrl(businessLicenseUrl)) {
    errors.businessLicenseUrl =
      'Ảnh giấy phép kinh doanh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP, GIF).'
  }

  if (!address) {
    errors.address = 'Vui lòng nhập địa chỉ hợp tác xã.'
  } else if (address.length < 5 || address.length > 300) {
    errors.address = 'Địa chỉ hợp tác xã cần từ 5 đến 300 ký tự.'
  }

  return errors
}
