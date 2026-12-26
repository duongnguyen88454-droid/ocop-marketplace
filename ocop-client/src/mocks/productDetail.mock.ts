import tempImage from '@/assets/images/tempImage.png'
import type { PublicProductDetail } from '@/features/products/types/publicProduct.types'

import { MOCK_CATALOG_PRODUCTS } from './catalogProducts.mock'
import { MOCK_HOME_PRODUCT_TABS } from './homeProducts.mock'

// Tạo dữ liệu chi tiết mẫu khớp 100% schema PublicProductDetail của GET /api/v1/products/{productId}
export function getMockProductDetail(productId: string): PublicProductDetail {
  const catalogMatch = MOCK_CATALOG_PRODUCTS.find((p) => p.id === productId)
  const homeMatch = MOCK_HOME_PRODUCT_TABS.flatMap((tab) => tab.products).find(
    (p) => p.id === productId,
  )

  const name =
    catalogMatch?.name ??
    homeMatch?.title ??
    'Chè Tân Cương Thái Nguyên Đặc Biệt (Hộp 500g)'
  const basePrice = catalogMatch?.minUnitPrice ?? homeMatch?.price ?? 185000
  const ocopStar: 3 | 4 | 5 = catalogMatch?.ocopStar ?? 5
  const weightKg = catalogMatch?.weightKg ?? homeMatch?.weightKg ?? 0.5
  const provinceCode = catalogMatch?.provinceCode ?? 'Thái Nguyên'
  const cooperativeName =
    catalogMatch?.cooperativeName ?? 'HTX Chè Tân Cương Thái Nguyên'
  const coopId = catalogMatch?.coopId ?? 'coop-1'
  const ratingAvg = catalogMatch?.ratingAvg ?? homeMatch?.rating ?? 4.9
  const soldCount = catalogMatch?.soldCount ?? 1280
  const availableStock = catalogMatch?.availableStock ?? 420
  const isPerishable = catalogMatch?.isPerishable ?? false
  const moq = catalogMatch?.moq ?? 10

  return {
    id: productId,
    name,
    description: `${name} được sản xuất trực tiếp tại vùng nguyên liệu đạt chuẩn OCOP ${ocopStar} sao.\n\nQuy trình canh tác và chế biến được kiểm soát chặt chẽ từng lô hàng (quản lý xuất kho theo nguyên tắc FEFO — ưu tiên lô hạn sử dụng gần nhất). Mỗi thùng hàng giao tới doanh nghiệp thu mua đều đính kèm mã QR truy xuất ngày sản xuất, hạn sử dụng và chứng nhận OCOP còn hiệu lực.`,
    images: [
      { id: `${productId}-img-1`, imageUrl: tempImage, sortOrder: 0 },
      { id: `${productId}-img-2`, imageUrl: tempImage, sortOrder: 1 },
      { id: `${productId}-img-3`, imageUrl: tempImage, sortOrder: 2 },
    ],
    weightKg,
    isPerishable,
    ocopStar,
    ratingAvg,
    soldCount,
    availableStock,
    tiers: [
      { minQuantity: moq, unitPrice: basePrice },
      {
        minQuantity: Math.max(moq * 3, 50),
        unitPrice: Math.round((basePrice * 0.92) / 1000) * 1000,
      },
      {
        minQuantity: Math.max(moq * 6, 100),
        unitPrice: Math.round((basePrice * 0.85) / 1000) * 1000,
      },
    ],
    cooperative: {
      id: coopId,
      cooperativeName,
      provinceCode,
      address: `Khu sản xuất tập trung OCOP, ${provinceCode}`,
    },
    certificate: {
      starRating: String(ocopStar) as '3' | '4' | '5',
      decisionNumber: '123/QĐ-UBND',
      issueDate: '2025-01-15',
      expiryDate: '2028-01-15',
    },
  }
}
