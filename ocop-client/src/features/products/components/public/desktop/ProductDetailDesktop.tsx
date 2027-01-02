import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { productSeo } from '@/utils/seo/detailSeo'
import { Link } from 'react-router'

import { ProductDetailSkeleton } from '@/components/skeletons'

import { useAddProductToCart } from '../../../hooks/public/useAddProductToCart'
import { usePublicProductDetail } from '../../../hooks/public/usePublicProductDetail'
import { ProductDetailView } from '../shared/product-detail'

interface ProductDetailDesktopProps {
  productId: string
}

// Giao diện trang Chi tiết sản phẩm OCOP dành riêng cho Laptop / Desktop (nối API thật)
export function ProductDetailDesktop({ productId }: ProductDetailDesktopProps) {
  const { product, isLoading, error } = usePublicProductDetail(productId)
  const handleAddToCart = useAddProductToCart()

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-5 lg:px-5">
        <ProductDetailSkeleton />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-12 text-center lg:px-5">
        <SeoHead page={hiddenPage} />
        <div className="rounded-xl bg-card p-8 shadow-xs">
          <p className="text-base font-semibold text-foreground">
            {error ?? 'Không tìm thấy sản phẩm'}
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Quay lại danh sách sản phẩm
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 lg:px-5">
      <SeoHead page={productSeo(product)} />
      <ProductDetailView product={product} onAddToCart={handleAddToCart} />
    </div>
  )
}
