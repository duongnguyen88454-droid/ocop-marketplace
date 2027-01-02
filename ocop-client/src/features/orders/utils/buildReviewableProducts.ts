import type { SubOrderItem } from '@/features/orders/types/order.types'
import type { ReviewableSubOrderProduct } from '@/features/reviews'

// Gộp các dòng sản phẩm trùng productId (khi 1 sản phẩm phân bổ qua nhiều lô FEFO) để đánh giá đúng 1 lần/SP
export function buildReviewableProducts(
  items: SubOrderItem[],
): ReviewableSubOrderProduct[] {
  const byProductId = new Map<string, ReviewableSubOrderProduct>()

  for (const item of items) {
    const existing = byProductId.get(item.productId)
    if (existing) {
      existing.quantity += item.quantity
    } else {
      byProductId.set(item.productId, {
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        batchCode: item.batchCode,
      })
    }
  }

  return Array.from(byProductId.values())
}

