import { useParams } from 'react-router'

import { ProductDetailDesktop } from '@/features/products/components/public/desktop/ProductDetailDesktop'
import { ProductDetailMobile } from '@/features/products/components/public/mobile/ProductDetailMobile'
import { useIsMobileDevice } from '@/hooks'

export function ProductDetailPage() {
  const { productId = 'sp-1' } = useParams<{ productId: string }>()
  const isMobile = useIsMobileDevice()

  return isMobile ? (
    <ProductDetailMobile productId={productId} />
  ) : (
    <ProductDetailDesktop productId={productId} />
  )
}

