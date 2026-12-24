import { useParams } from 'react-router'

import { ProductDetailDesktop } from '@/features/products/components/public/desktop/ProductDetailDesktop'
import { useIsMobileDevice } from '@/hooks'

export function ProductDetailPage() {
  const { productId = 'sp-1' } = useParams<{ productId: string }>()
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <ProductDetailDesktop productId={productId} />
      </div>
    )
  }

  return <ProductDetailDesktop productId={productId} />
}

