import { ProductDetailView } from '../shared/product-detail'

import { usePublicProductDetail } from '../../../hooks/public/usePublicProductDetail'

interface ProductDetailDesktopProps {
  productId: string
}

// Giao diện trang Chi tiết sản phẩm OCOP dành riêng cho Laptop / Desktop
export function ProductDetailDesktop({ productId }: ProductDetailDesktopProps) {
  const product = usePublicProductDetail(productId)

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 lg:px-5">
      <ProductDetailView product={product} />
    </div>
  )
}

