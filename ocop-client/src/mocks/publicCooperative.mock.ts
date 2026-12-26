import tempImage from '@/assets/images/tempImage.png'
import type { PublicCooperativeProfile } from '@/features/producers/types/publicCooperative.types'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import type { RelatedProduct } from '@/types'

import { MOCK_CATALOG_PRODUCTS } from './catalogProducts.mock'

export const MOCK_COOPERATIVE_AVATAR_URL = tempImage

// Dữ liệu mẫu hồ sơ công khai 1 Hợp tác xã (khớp 100% schema PublicCooperativeProfile của GET /api/v1/cooperatives/{coopId})
export function getMockCooperativeProfile(
  coopId: string,
): PublicCooperativeProfile {
  const matchedProducts = MOCK_CATALOG_PRODUCTS.filter(
    (product) => product.coopId === coopId,
  )
  const firstProduct = matchedProducts[0]

  const cooperativeName =
    firstProduct?.cooperativeName ?? 'Hợp tác xã Chè Tân Cương Thái Nguyên'
  const provinceCode = firstProduct?.provinceCode ?? 'Thái Nguyên'
  const totalProducts =
    matchedProducts.length > 0 ? matchedProducts.length : 12
  const avgRating =
    matchedProducts.length > 0
      ? Number(
          (
            matchedProducts.reduce((sum, item) => sum + item.ratingAvg, 0) /
            matchedProducts.length
          ).toFixed(1),
        )
      : 4.9
  const totalSoldCount =
    matchedProducts.length > 0
      ? matchedProducts.reduce((sum, item) => sum + item.soldCount, 0)
      : 1280

  return {
    id: coopId,
    cooperativeName,
    provinceCode,
    address: `Khu sản xuất tập trung OCOP, ${provinceCode}`,
    totalProducts,
    avgRating,
    totalSoldCount,
    storySlug: `cau-chuyen-${coopId}`,
    createdAt: '2024-06-15T00:00:00.000Z',
  }
}

// Dữ liệu mẫu sản phẩm bán chạy của 1 HTX (sau này nối API GET /api/v1/products?coopId={coopId}&sortBy=best_selling)
export function getMockCooperativeBestSellers(
  coopId: string,
): RelatedProduct[] {
  const coopProducts = MOCK_CATALOG_PRODUCTS.filter(
    (item) => item.coopId === coopId,
  )
  const source =
    coopProducts.length >= 4 ? coopProducts : MOCK_CATALOG_PRODUCTS

  return [...source]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      title: item.name,
      price: item.minUnitPrice,
      weightKg: item.weightKg,
      rating: item.ratingAvg,
      reviews: item.soldCount,
      image: item.thumbnailUrl ?? undefined,
      badge: `OCOP ${item.ocopStar} sao`,
      provinceCode: item.provinceCode,
      moq: item.moq,
      cooperativeName: item.cooperativeName,
      to: `/products/${item.id}`,
    }))
}

// Dữ liệu mẫu danh sách toàn bộ sản phẩm của 1 HTX (sau này nối API GET /api/v1/products?coopId={coopId})
export function getMockCooperativeProducts(
  coopId: string,
): PublicProductCard[] {
  const coopProducts = MOCK_CATALOG_PRODUCTS.filter(
    (item) => item.coopId === coopId,
  )
  return coopProducts.length >= 7 ? coopProducts : MOCK_CATALOG_PRODUCTS
}

