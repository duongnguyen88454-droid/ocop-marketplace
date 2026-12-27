import type { VietnamRegion } from '@/constants/vietnamProvinces'
import { customizeAxios } from '@/lib/axios'
import { fetchWithCache } from '@/lib/queryCache'
import type { PaginatedResult } from '@/utils'

import type {
  ProductSortOption,
  PublicProductCard,
  PublicProductDetail,
} from '../types/publicProduct.types'

export interface ListPublicProductsParams {
  keyword?: string
  ocopStar?: '3' | '4' | '5'
  provinceCode?: string
  region?: VietnamRegion
  coopId?: string
  isPerishable?: boolean
  minPrice?: number
  maxPrice?: number
  sortBy?: ProductSortOption
  page?: number
  limit?: number
}

// API #7: Lấy danh sách sản phẩm OCOP công khai (có cache 60s + gộp request trùng)
export async function getPublicProducts(
  params: ListPublicProductsParams = {},
): Promise<PaginatedResult<PublicProductCard>> {
  const cacheKey = `public-products:${JSON.stringify(params)}`
  return fetchWithCache(cacheKey, async () => {
    const { data } = await customizeAxios.get<
      PaginatedResult<PublicProductCard>
    >('/products', { params })
    return data
  })
}

// API #8: Lấy chi tiết sản phẩm OCOP công khai (có cache 60s + gộp request trùng)
export async function getPublicProductDetail(
  productId: string,
): Promise<PublicProductDetail> {
  const cacheKey = `public-product-detail:${productId}`
  return fetchWithCache(cacheKey, async () => {
    const { data } = await customizeAxios.get<PublicProductDetail>(
      `/products/${productId}`,
    )
    return data
  })
}
