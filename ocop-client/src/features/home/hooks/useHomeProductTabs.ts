import { useMemo } from 'react'

import type { RelatedProductTab } from '@/components/related-products'
import { MOCK_HOME_PRODUCT_TABS } from '@/mocks'

// Hook cung cấp danh sách tab sản phẩm nổi bật cho trang chủ (sau này nối API GET /api/v1/products)
export function useHomeProductTabs(): RelatedProductTab[] {
  return useMemo(() => MOCK_HOME_PRODUCT_TABS, [])
}
