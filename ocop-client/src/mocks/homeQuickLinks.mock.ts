import type { HomeQuickLink } from '@/features/home/types/home.types'

// Các lối tắt lọc nhanh trên Trang chủ Mobile (khớp query params của GET /api/v1/products)
export const MOCK_HOME_QUICK_LINKS: HomeQuickLink[] = [
  { id: 'all', label: 'Tất cả', to: '/products' },
  { id: 'ocop-5', label: 'OCOP 5★', to: '/products?ocopStar=5' },
  { id: 'best-selling', label: 'Bán chạy', to: '/products?sortBy=best_selling' },
  { id: 'perishable', label: 'Hàng tươi sống', to: '/products?isPerishable=true' },
  { id: 'wholesale', label: 'Giá sỉ tốt', to: '/products?sortBy=price_asc' },
]

