import { useMemo } from 'react'

import type { PublicProductCard } from '@/features/products/types/publicProduct.types'
import { getMockCooperativeProducts } from '@/mocks'

// Hook lấy danh sách sản phẩm thuộc 1 HTX (sau này nối API GET /api/v1/products?coopId={coopId})
export function useCooperativeProducts(coopId: string): PublicProductCard[] {
  return useMemo(() => getMockCooperativeProducts(coopId), [coopId])
}

