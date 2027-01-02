import { SeoHead } from '@/components/common/SeoHead'
import { hiddenPage } from '@/config/seo'
import { productSeo } from '@/utils/seo/detailSeo'
import { AwardIcon, MapPinIcon } from 'lucide-react'
import { Link } from 'react-router'

import { ProductDetailSkeleton } from '@/components/skeletons'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import { useAddProductToCart } from '../../../hooks/public/useAddProductToCart'
import { useProductOrderSelection } from '../../../hooks/public/useProductOrderSelection'
import { usePublicProductDetail } from '../../../hooks/public/usePublicProductDetail'
import type {
  ProductDetailSpec,
  PublicProductDetail,
} from '../../../types/publicProduct.types'
import {
  ProductCooperativeCard,
  ProductDetailHeader,
  ProductDetailTabs,
  ProductPriceSummary,
  ProductWholesaleTiers,
} from '../shared/product-detail'
import { ProductMobileGallery } from './ProductMobileGallery'
import { ProductMobileStickyBar } from './ProductMobileStickyBar'

interface ProductDetailMobileContentProps {
  product: PublicProductDetail
}

function ProductDetailMobileContent({
  product,
}: ProductDetailMobileContentProps) {
  const handleAddToCart = useAddProductToCart()

  const {
    sortedTiers,
    moq,
    maxStock,
    quantity,
    activeTier,
    unitPrice,
    subtotal,
    isOutOfStock,
    isAdding,
    addedSuccess,
    setSafeQuantity,
    handleAddClick,
  } = useProductOrderSelection(product, handleAddToCart)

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
    <div className="mx-auto w-full max-w-lg space-y-3.5 px-3 pt-3 pb-32">
      <SeoHead page={productSeo(product)} />
      <ProductMobileGallery
        images={product.images}
        productName={product.name}
      />

      <section className="space-y-4 rounded-xl bg-card p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" />
            <span>
              {getProvinceDisplayName(product.cooperative.provinceCode)}
            </span>
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-[#A6822A]">
            <AwardIcon className="size-3.5 shrink-0" />
            <span>OCOP {product.ocopStar}★</span>
          </span>
        </div>

        <ProductDetailHeader
          name={product.name}
          ratingAvg={product.ratingAvg}
          soldCount={product.soldCount}
          weightKg={product.weightKg}
        />

        <ProductPriceSummary unitPrice={unitPrice} />

        {sortedTiers.length > 0 && (
          <ProductWholesaleTiers
            tiers={sortedTiers}
            activeMinQuantity={activeTier?.minQuantity ?? moq}
            onSelectQuantity={setSafeQuantity}
          />
        )}
      </section>

      <section className="rounded-xl bg-card px-4 shadow-xs">
        <ProductCooperativeCard cooperative={product.cooperative} />
      </section>

      <section className="rounded-xl bg-card p-4 shadow-xs">
        <ProductDetailTabs
          productId={product.id}
          productName={product.name}
          description={product.description}
          specs={specs}
          certificate={product.certificate}
        />
      </section>

      <ProductMobileStickyBar
        quantity={quantity}
        moq={moq}
        maxStock={maxStock}
        subtotal={subtotal}
        isOutOfStock={isOutOfStock}
        isAdding={isAdding}
        addedSuccess={addedSuccess}
        onQuantityChange={setSafeQuantity}
        onAddClick={() => void handleAddClick()}
      />
    </div>
  )
}

interface ProductDetailMobileProps {
  productId: string
}

// Giao diện trang Chi tiết sản phẩm OCOP dành riêng cho Mobile (/products/:productId)
export function ProductDetailMobile({ productId }: ProductDetailMobileProps) {
  const { product, isLoading, error } = usePublicProductDetail(productId)

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-3">
        <ProductDetailSkeleton />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto w-full max-w-lg px-3 py-8 text-center">
        <SeoHead page={hiddenPage} />
        <div className="rounded-xl bg-card p-6 shadow-xs">
          <p className="text-sm font-semibold text-foreground">
            {error ?? 'Không tìm thấy sản phẩm'}
          </p>
          <Link
            to="/products"
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Quay lại danh sách sản phẩm
          </Link>
        </div>
      </div>
    )
  }

  return <ProductDetailMobileContent product={product} />
}
