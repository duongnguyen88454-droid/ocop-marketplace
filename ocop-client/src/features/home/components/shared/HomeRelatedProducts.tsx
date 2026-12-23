import { RelatedProductsBlock } from '@/components/related-products'

import { useHomeProductTabs } from '../../hooks/useHomeProductTabs'

// Khối sản phẩm nổi bật / bán chạy trên trang chủ (dùng RelatedProductsBlock)
export function HomeRelatedProducts() {
  const tabs = useHomeProductTabs()

  return (
    <RelatedProductsBlock
      title="Sản phẩm OCOP nổi bật"
      tabs={tabs}
      viewMoreTo="/products"
    />
  )
}

