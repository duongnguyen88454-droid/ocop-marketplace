import type { ProductInventorySummary } from '@/features/products/types/batch.types'
import type { HtxProductSummary } from '@/features/products/types/product.types'

import type {
  CollectionSubmissionItem,
  HtxCollectionItem,
  SellerSelectableProduct,
} from '../types/collection.types'

export interface ProductEligibilityCheck {
  eligible: boolean
  reason: string | null
}

// Kiểm tra 6 tiêu chí đầu vào trên từng sản phẩm của HTX (khớp logic Backend; BE kiểm tra lại hạn chứng nhận OCOP trong Transaction)
export function checkSellerProductEligibility(
  product: SellerSelectableProduct,
  collection: HtxCollectionItem,
  activeSubmittedIds: Set<string>,
): ProductEligibilityCheck {
  if (activeSubmittedIds.has(product.id)) {
    return { eligible: false, reason: 'Đã đăng ký trong chiến dịch này' }
  }
  if (!product.isActive) {
    return { eligible: false, reason: 'Sản phẩm đang tạm ẩn' }
  }
  if (!product.hasApprovedCertificate) {
    return { eligible: false, reason: 'Chưa có chứng nhận OCOP được duyệt' }
  }
  if (
    collection.minOcopStar !== null &&
    product.ocopStar < collection.minOcopStar
  ) {
    return {
      eligible: false,
      reason: `Chưa đạt tối thiểu ${collection.minOcopStar}★ OCOP`,
    }
  }

  const endDateStr = collection.endDate.slice(0, 10)
  if (product.ocopExpiryDate && product.ocopExpiryDate < endDateStr) {
    return {
      eligible: false,
      reason: 'Chứng nhận OCOP hết hạn trước khi sự kiện kết thúc',
    }
  }

  const requiredStock = Math.max(
    collection.minAvailableStock ?? 0,
    product.moq,
  )
  if (product.availableStock < requiredStock) {
    return {
      eligible: false,
      reason: `Tồn kho (${product.availableStock}) chưa đạt mức tối thiểu (${requiredStock})`,
    }
  }

  return { eligible: true, reason: null }
}

// Đếm số sản phẩm đang chiếm slot (PENDING + APPROVED) của HTX trong 1 chiến dịch
export function countActiveSubmissions(
  submissions: CollectionSubmissionItem[],
): number {
  return submissions.filter(
    (s) => s.status === 'PENDING' || s.status === 'APPROVED',
  ).length
}

// Ghép danh sách sản phẩm HTX với tổng tồn kho thực tế từ phân hệ Kho & Lô hàng (/htx/batches)
export function mapHtxProductsToSelectable(
  products: HtxProductSummary[],
  inventoryItems: ProductInventorySummary[],
): SellerSelectableProduct[] {
  const stockByProductId = new Map<string, number>()
  for (const inv of inventoryItems) {
    stockByProductId.set(inv.productId, inv.totalRemainingQty)
  }

  return products.map((product) => {
    const moq =
      product.tiers.length > 0
        ? Math.min(...product.tiers.map((t) => t.minQuantity))
        : 1
    return {
      id: product.id,
      name: product.name,
      thumbnailUrl: product.thumbnailUrl ?? null,
      ocopStar: product.ocopStar ?? 0,
      hasApprovedCertificate: product.latestCertificateStatus === 'APPROVED',
      ocopExpiryDate: null,
      availableStock: stockByProductId.get(product.id) ?? 0,
      moq,
      isActive: product.isActive,
    }
  })
}
