import { ProductFiltersSidebar } from '@/components/product-filters'

import { usePublicProductsCatalog } from '../../../hooks/public/usePublicProductsCatalog'

// Giao diện trang danh sách sản phẩm OCOP dành riêng cho Laptop / Desktop
export function ProductsCatalogDesktop() {
  const products = usePublicProductsCatalog()

  return (
    <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
      <ProductFiltersSidebar title="Sản phẩm OCOP" products={products} />
    </div>
  )
}

