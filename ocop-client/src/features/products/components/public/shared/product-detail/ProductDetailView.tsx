import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import { ProductCooperativeCard } from './ProductCooperativeCard'
import { ProductDetailGallery } from './ProductDetailGallery'
import { ProductDetailInfo } from './ProductDetailInfo'
import { ProductDetailTabs } from './ProductDetailTabs'
import type {
  ProductDetailProps,
  ProductDetailSpec,
} from '../../../../types/publicProduct.types'

// Khung giao diện Chi tiết sản phẩm OCOP B2B: 2 cột Ảnh & Đặt sỉ -> Dải Hợp tác xã ngang -> 5 Tab chi tiết
export function ProductDetailView({
  product,
  onAddToCart,
  className,
}: ProductDetailProps) {
  const specs: ProductDetailSpec[] = [
    { label: 'Phân hạng OCOP', value: `OCOP ${product.ocopStar} sao` },
    {
      label: 'Tỉnh / Thành phố',
      value: getProvinceDisplayName(product.cooperative.provinceCode, false),
    },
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
    {
      label: 'Tồn kho khả dụng',
      value: `${product.availableStock.toLocaleString('vi-VN')} sản phẩm`,
    },
  ]

  return (
    <section
      className={cn(
        'w-full space-y-8 rounded-xl bg-card p-6 shadow-xs sm:p-8',
        className,
      )}
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        <ProductDetailGallery
          images={product.images}
          productName={product.name}
        />

        <ProductDetailInfo product={product} onAddToCart={onAddToCart} />
      </div>

      <ProductCooperativeCard cooperative={product.cooperative} />

      <ProductDetailTabs
        productId={product.id}
        productName={product.name}
        description={product.description}
        specs={specs}
        certificate={product.certificate}
      />
    </section>
  )
}
