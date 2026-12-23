import { useMemo } from 'react'

import type { CatalogProduct } from '@/components/product-filters'
import { MOCK_CATALOG_PRODUCTS } from '@/mocks'

// Hook cung cấp danh sách sản phẩm OCOP công khai (sau này nối API GET /api/v1/products)
export function usePublicProductsCatalog(): CatalogProduct[] {
  return useMemo(() => MOCK_CATALOG_PRODUCTS, [])
}

