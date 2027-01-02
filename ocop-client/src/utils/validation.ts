// Tập hợp hàm kiểm tra định dạng dữ liệu thuần dùng chung cho các validator trong từng feature

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const VN_PHONE_REGEX = /^(?:0|\+84)(?:(?:3|5|7|8|9)\d{8}|2\d{9})$/
const VN_TAX_CODE_REGEX = /^\d{10}(?:-\d{3})?$/
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const IMAGE_URL_OR_BASE64_REGEX =
  /^(https?:\/\/[^\s]+|data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)$/i

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
])

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim())
}

// Kiểm tra số điện thoại Việt Nam (di động 10 số 03/05/07/08/09 hoặc cố định 02, hỗ trợ +84)
export function isValidVietnamPhone(value: string): boolean {
  const normalized = value.trim().replace(/[\s.-]+/g, '')
  return VN_PHONE_REGEX.test(normalized)
}

// Kiểm tra mã số thuế doanh nghiệp Việt Nam (10 chữ số hoặc 10-3 chữ số chi nhánh)
export function isValidVietnamTaxCode(value: string): boolean {
  return VN_TAX_CODE_REGEX.test(value.trim())
}

// Kiểm tra slug chuẩn URL (chữ thường không dấu, số và dấu gạch ngang)
export function isValidSlug(value: string): boolean {
  return SLUG_REGEX.test(value.trim())
}

// Kiểm tra URL ảnh Cloudinary/HTTP(S) hoặc chuỗi Base64 ảnh hợp lệ
export function isValidImageUrl(value: string): boolean {
  return IMAGE_URL_OR_BASE64_REGEX.test(value.trim())
}

// Kiểm tra file ảnh tải lên (định dạng PNG/JPG/WEBP/GIF & dung lượng tối đa)
export function validateImageFile(file: File, maxSizeMb = 5): string | null {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return 'Chỉ hỗ trợ ảnh định dạng PNG, JPG, WEBP hoặc GIF.'
  }
  const maxBytes = maxSizeMb * 1024 * 1024
  if (file.size > maxBytes) {
    return `Dung lượng ảnh tối đa ${maxSizeMb}MB.`
  }
  return null
}

// Lấy chuỗi ngày hôm nay (YYYY-MM-DD) theo múi giờ Việt Nam (UTC+7)
export function getTodayDateStringVn(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
}

