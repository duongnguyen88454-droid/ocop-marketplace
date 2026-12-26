import { useMemo } from 'react'

import { RelatedProductsBlock } from '@/components/related-products'
import type { RelatedProduct, RelatedProductTab } from '@/types'

import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'

export interface HomeRelatedProductsProps {
  /** Tiêu đề khối sản phẩm (VD: "Sản phẩm đang hot", "Đặc sản vùng miền", "Ưu đãi giảm giá") */
  title?: string
  /** Danh sách sản phẩm phẳng cho 1 nhóm duy nhất */
  products?: RelatedProduct[]
  /** Hoặc danh sách nhiều tab sản phẩm (ưu tiên dùng nếu có) */
  tabs?: RelatedProductTab[]
  /** Đường dẫn khi bấm nút "Xem thêm" (VD: "/products?region=BAC") */
  viewMoreTo?: string
  /** Nhãn của nút "Xem thêm" */
  viewMoreLabel?: string
  className?: string
}

// Khối sản phẩm tái sử dụng trên trang chủ (sản phẩm nổi bật, vùng miền, giảm giá, đang hot...)
export function HomeRelatedProducts({
  title = 'Sản phẩm OCOP nổi bật',
  products,
  tabs,
  viewMoreTo = '/products',
  viewMoreLabel,
  className,
}: HomeRelatedProductsProps) {
  const defaultTabs = useHomeProductTabs()

  const resolvedTabs = useMemo<RelatedProductTab[]>(() => {
    if (tabs && tabs.length > 0) return tabs
    if (products) {
      return [{ id: 'default', label: title, products }]
    }
    return defaultTabs
  }, [tabs, products, title, defaultTabs])

  return (
    <RelatedProductsBlock
      title={title}
      tabs={resolvedTabs}
      viewMoreTo={viewMoreTo}
      viewMoreLabel={viewMoreLabel}
      className={className}
    />
  )
}
