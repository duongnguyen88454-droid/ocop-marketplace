import { useMemo } from 'react'

import { RelatedProductsBlock } from '@/components/related-products'
import type { RelatedProduct, RelatedProductTab } from '@/types'

export interface HomeRelatedProductsProps {
  /** Tiêu đề khối sản phẩm (VD: "Sản phẩm đang hot", "Đặc sản vùng miền", "Ưu đãi giảm giá") */
  title?: string
  /** Danh sách sản phẩm phẳng cho 1 nhóm duy nhất */
  products?: RelatedProduct[]
  /** Hoặc danh sách nhiều tab sản phẩm (ưu tiên dùng nếu có) */
  tabs?: RelatedProductTab[]
  /** Trạng thái đang tải API từ component cha */
  isLoading?: boolean
  /** Đường dẫn khi bấm nút "Xem thêm" (VD: "/products?region=BAC") */
  viewMoreTo?: string
  /** Nhãn của nút "Xem thêm" */
  viewMoreLabel?: string
  className?: string
}

// Khối sản phẩm tái sử dụng trên trang chủ (nhận dữ liệu từ HomeDesktop để không gọi trùng API)
export function HomeRelatedProducts({
  title = 'Sản phẩm OCOP nổi bật',
  products,
  tabs,
  isLoading = false,
  viewMoreTo = '/products',
  viewMoreLabel,
  className,
}: HomeRelatedProductsProps) {
  const resolvedTabs = useMemo<RelatedProductTab[]>(() => {
    if (tabs && tabs.length > 0) return tabs
    return [{ id: 'default', label: title, products: products ?? [] }]
  }, [tabs, products, title])

  return (
    <RelatedProductsBlock
      title={title}
      tabs={resolvedTabs}
      isLoading={isLoading}
      viewMoreTo={viewMoreTo}
      viewMoreLabel={viewMoreLabel}
      className={className}
    />
  )
}
