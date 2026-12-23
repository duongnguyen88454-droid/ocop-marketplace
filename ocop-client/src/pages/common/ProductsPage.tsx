import { ProductsCatalogDesktop } from '@/features/products/components/public/desktop/ProductsCatalogDesktop'
import { useIsMobileDevice } from '@/hooks'

export function ProductsPage() {
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <h1 className="text-xl font-bold text-foreground">Sản phẩm OCOP</h1>
      </div>
    )
  }

  return <ProductsCatalogDesktop />
}
