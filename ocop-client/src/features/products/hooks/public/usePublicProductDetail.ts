import { useMemo } from 'react'

import type { PublicProductDetail } from '../../types/publicProduct.types'
import { getMockProductDetail } from '@/mocks'

// Hook lấy dữ liệu chi tiết 1 sản phẩm OCOP công khai (sau này nối API GET /api/v1/products/:productId)
export function usePublicProductDetail(productId: string): PublicProductDetail {
  return useMemo(() => getMockProductDetail(productId), [productId])
}
