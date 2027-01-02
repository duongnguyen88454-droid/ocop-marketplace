import { getTodayDateStringVn, isValidImageUrl } from '@/utils/validation'

import type { WholesaleTierItem } from '../types/product.types'

export interface ProductBaseValidationInput {
  name: string
  description: string
  weightKg: string
  images: string[]
  tiers: WholesaleTierItem[]
}

export interface ProductCertificateValidationInput {
  decisionNumber: string
  issueDate: string
  expiryDate: string
  certFileUrl: string
}

// Kiểm tra bảng giá sỉ theo bậc: số lượng nguyên dương, đơn giá > 0, không trùng bậc và mua nhiều không đắt hơn
export function validateWholesaleTiers(
  tiers: WholesaleTierItem[],
): string | null {
  if (tiers.length === 0) {
    return 'Vui lòng thiết lập ít nhất 1 bậc giá sỉ.'
  }

  const seenQty = new Set<number>()
  for (let i = 0; i < tiers.length; i += 1) {
    const tier = tiers[i]
    if (!Number.isInteger(tier.minQuantity) || tier.minQuantity < 1) {
      return `Bậc giá #${i + 1}: số lượng tối thiểu phải là số nguyên lớn hơn 0.`
    }
    if (!Number.isFinite(tier.unitPrice) || tier.unitPrice <= 0) {
      return `Bậc giá #${i + 1}: đơn giá phải lớn hơn 0 VNĐ.`
    }
    if (seenQty.has(tier.minQuantity)) {
      return `Số lượng tối thiểu (${tier.minQuantity} SP) bị trùng giữa các bậc giá.`
    }
    seenQty.add(tier.minQuantity)
  }

  const sorted = [...tiers].sort((a, b) => a.minQuantity - b.minQuantity)
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].unitPrice > sorted[i - 1].unitPrice) {
      return `Đơn giá bậc từ ${sorted[i].minQuantity} SP không được cao hơn bậc ${sorted[i - 1].minQuantity} SP.`
    }
  }

  return null
}

// Kiểm tra thông tin cơ bản, khối lượng, hình ảnh và bảng giá sỉ của sản phẩm OCOP
export function validateProductBaseFields(
  input: ProductBaseValidationInput,
): string | null {
  const name = input.name.trim()
  const description = input.description.trim()
  const parsedWeight = Number(input.weightKg)

  if (!name) return 'Vui lòng nhập tên sản phẩm OCOP.'
  if (name.length < 3 || name.length > 200) {
    return 'Tên sản phẩm cần từ 3 đến 200 ký tự.'
  }

  if (!description) return 'Vui lòng nhập mô tả sản phẩm.'
  if (description.length < 10 || description.length > 5000) {
    return 'Mô tả sản phẩm cần từ 10 đến 5.000 ký tự.'
  }

  if (!input.weightKg.trim() || !Number.isFinite(parsedWeight) || parsedWeight <= 0) {
    return 'Khối lượng đóng gói phải là số lớn hơn 0 kg.'
  }
  if (parsedWeight > 500) {
    return 'Khối lượng đóng gói tối đa 500 kg/sản phẩm.'
  }

  if (input.images.length === 0) {
    return 'Vui lòng tải lên ít nhất 1 ảnh sản phẩm.'
  }
  if (input.images.some((url) => !isValidImageUrl(url))) {
    return 'Có đường dẫn ảnh sản phẩm không hợp lệ.'
  }

  return validateWholesaleTiers(input.tiers)
}

// Kiểm tra hồ sơ chứng nhận OCOP: số quyết định, ngày cấp <= hôm nay, ngày hết hạn > ngày cấp & còn hiệu lực
export function validateProductCertificateFields(
  cert: ProductCertificateValidationInput,
): string | null {
  const decisionNumber = cert.decisionNumber.trim()
  const today = getTodayDateStringVn()

  if (!decisionNumber) {
    return 'Vui lòng nhập số quyết định chứng nhận OCOP.'
  }
  if (decisionNumber.length < 3 || decisionNumber.length > 100) {
    return 'Số quyết định OCOP cần từ 3 đến 100 ký tự.'
  }

  if (!cert.issueDate || !cert.expiryDate) {
    return 'Vui lòng chọn đầy đủ ngày cấp và ngày hết hạn chứng nhận OCOP.'
  }
  if (cert.issueDate > today) {
    return 'Ngày cấp chứng nhận OCOP không được lớn hơn ngày hôm nay.'
  }
  if (cert.expiryDate <= cert.issueDate) {
    return 'Ngày hết hạn chứng nhận OCOP phải sau ngày cấp.'
  }
  if (cert.expiryDate < today) {
    return 'Chứng nhận OCOP đã hết hạn, không thể nộp duyệt.'
  }

  if (!cert.certFileUrl.trim() || !isValidImageUrl(cert.certFileUrl)) {
    return 'Vui lòng tải lên ảnh giấy chứng nhận OCOP hợp lệ.'
  }

  return null
}

// Kiểm tra trọn bộ form Tạo mới / Nộp lại sản phẩm OCOP
export function validateFullProductForm(
  base: ProductBaseValidationInput,
  cert: ProductCertificateValidationInput,
): string | null {
  return (
    validateProductBaseFields(base) ?? validateProductCertificateFields(cert)
  )
}

