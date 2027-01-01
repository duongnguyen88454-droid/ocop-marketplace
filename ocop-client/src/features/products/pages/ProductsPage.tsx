import { ProductsCatalogDesktop } from '@/features/products/components/public/desktop/ProductsCatalogDesktop'
import { ProductsCatalogMobile } from '@/features/products/components/public/mobile/ProductsCatalogMobile'
import { useIsMobileDevice } from '@/hooks'

export function ProductsPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? <ProductsCatalogMobile /> : <ProductsCatalogDesktop />
}
