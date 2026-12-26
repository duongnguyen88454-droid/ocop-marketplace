import { useMemo } from 'react'

import { getMockCooperativeBestSellers } from '@/mocks'
import type { RelatedProduct } from '@/types'

// Hook lấy danh sách sản phẩm bán chạy của 1 HTX (sau này nối API GET /api/v1/products?coopId={coopId}&sortBy=best_selling)
export function useCooperativeBestSellers(coopId: string): RelatedProduct[] {
  return useMemo(() => getMockCooperativeBestSellers(coopId), [coopId])
}

