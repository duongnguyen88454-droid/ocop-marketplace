import { cn } from '@/lib/utils'

import { ProductDetailGallery } from './ProductDetailGallery'
import { ProductDetailInfo } from './ProductDetailInfo'
import { ProductDetailTabs } from './ProductDetailTabs'
import type {
  ProductDetailProps,
  ProductDetailSpec,
} from '../../../../types/publicProduct.types'

// Khung giao diện Chi tiết sản phẩm OCOP B2B (ghép Gallery, Thông tin/Giá sỉ và Tabs)
export function ProductDetailView({
  product,
  onAddToCart,
  className,
}: ProductDetailProps) {
  const specs: ProductDetailSpec[] = [
    { label: 'Phân hạng OCOP', value: `OCOP ${product.ocopStar} sao` },
    {
      label: 'Số quyết định OCOP',
      value: product.certificate.decisionNumber,
    },
    {
      label: 'Hiệu lực chứng nhận',
      value: `${product.certificate.issueDate} – ${product.certificate.expiryDate}`,
    },
    { label: 'Tỉnh / Thành phố', value: product.cooperative.provinceCode },
    {
      label: 'Khối lượng đóng gói',
      value: `${product.weightKg} kg / sản phẩm`,
    },
    {
      label: 'Phân loại bảo quản',
      value: product.isPerishable
        ? 'Hàng tươi sống / cần bảo quản lạnh'
        : 'Hàng thường (bảo quản khô ráo, thoáng mát)',
    },
  ]

  return (
    <section className={cn('w-full', className)}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductDetailGallery
          images={product.images}
          productName={product.name}
          badge={`OCOP ${product.ocopStar} sao`}
        />

        <ProductDetailInfo product={product} onAddToCart={onAddToCart} />
      </div>

      <ProductDetailTabs description={product.description} specs={specs} />
    </section>
  )
}
