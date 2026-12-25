import { ProductFiltersSidebar } from '../shared/product-filters'

import { usePublicProductsCatalog } from '../../../hooks/public/usePublicProductsCatalog'

// Giao diện trang danh sách sản phẩm OCOP dành riêng cho Laptop / Desktop
export function ProductsCatalogDesktop() {
  const products = usePublicProductsCatalog()

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 lg:px-5">
      <ProductFiltersSidebar title="Sản phẩm OCOP" products={products} />
    </div>
  )
}

