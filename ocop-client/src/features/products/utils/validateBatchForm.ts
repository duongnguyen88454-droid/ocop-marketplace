import { getTodayDateStringVn } from '@/utils/validation'

const MAX_BATCH_QUANTITY = 1_000_000

export interface CreateBatchValidationInput {
  originDate: string
  expiryDate: string
  quantity: string
}

// Kiểm tra hợp lệ dữ liệu nhập lô hàng FEFO mới
export function validateCreateBatchForm(
  input: CreateBatchValidationInput,
): string | null {
  const today = getTodayDateStringVn()
  const rawQty = input.quantity.trim()
  const parsedQty = Number(rawQty)

  if (!input.originDate || !input.expiryDate) {
    return 'Vui lòng chọn đầy đủ ngày sản xuất và hạn sử dụng.'
  }
  if (input.originDate > today) {
    return 'Ngày sản xuất / thu hoạch không được lớn hơn ngày hôm nay.'
  }
  if (input.expiryDate < input.originDate) {
    return 'Hạn sử dụng phải lớn hơn hoặc bằng ngày sản xuất.'
  }
  if (input.expiryDate < today) {
    return 'Không thể nhập lô hàng đã quá hạn sử dụng.'
  }
  if (
    !rawQty ||
    !Number.isSafeInteger(parsedQty) ||
    parsedQty < 1 ||
    parsedQty > MAX_BATCH_QUANTITY
  ) {
    return `Số lượng nhập phải là số nguyên từ 1 đến ${MAX_BATCH_QUANTITY.toLocaleString('vi-VN')}.`
  }

  return null
}

// Kiểm tra hợp lệ số lượng tồn kho điều chỉnh của lô hàng
export function validateUpdateBatchQtyForm(
  rawQty: string,
  initialQty: number,
): string | null {
  const trimmed = rawQty.trim()
  const parsed = Number(trimmed)

  if (
    !trimmed ||
    !Number.isSafeInteger(parsed) ||
    parsed < 0 ||
    parsed > initialQty
  ) {
    return `Tồn kho mới phải là số nguyên từ 0 đến ${initialQty.toLocaleString('vi-VN')}.`
  }

  return null
}

