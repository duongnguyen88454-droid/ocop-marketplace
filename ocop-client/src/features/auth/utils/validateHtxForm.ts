import { isValidProvinceCodeV2 } from '@/constants/vietnamProvinces'

import type { HtxFormErrors, HtxFormValues } from '../types/auth.types'

export const HTX_FIELD_CLASS =
  'h-12 rounded-xl border-border/70 bg-muted/60 px-4 text-sm text-foreground placeholder:text-muted-foreground'

const IMAGE_URL_OR_BASE64_REGEX =
  /^(https?:\/\/[^\s]+|data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)$/i

// Kiểm tra chuỗi ảnh URL (Cloudinary/Cloud) hoặc Base64 hợp lệ
const isValidImageUrl = (value: string) => IMAGE_URL_OR_BASE64_REGEX.test(value)

// Kiểm tra hợp lệ dữ liệu form đăng ký hợp tác xã
export const validateHtxForm = (values: HtxFormValues): HtxFormErrors => {
  const errors: HtxFormErrors = {}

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
  if (!values.cooperativeName.trim()) {
    errors.cooperativeName = 'Vui lòng nhập tên hợp tác xã.'
  }
  if (!values.provinceCode.trim()) {
    errors.provinceCode = 'Vui lòng chọn tỉnh/thành phố.'
  } else if (!isValidProvinceCodeV2(values.provinceCode)) {
    errors.provinceCode = 'Tỉnh/thành phố không hợp lệ.'
  }
  if (!values.businessLicenseUrl.trim()) {
    errors.businessLicenseUrl = 'Vui lòng tải lên ảnh giấy phép kinh doanh.'
  } else if (!isValidImageUrl(values.businessLicenseUrl.trim())) {
    errors.businessLicenseUrl = 'Ảnh giấy phép kinh doanh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP, GIF).'
  }
  if (!values.address.trim()) {
    errors.address = 'Vui lòng nhập địa chỉ hợp tác xã.'
  }

  return errors
}

