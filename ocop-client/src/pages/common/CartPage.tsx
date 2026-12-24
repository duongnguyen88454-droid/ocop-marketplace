import { CartDesktop } from '@/features/cart/components/desktop/CartDesktop'
import { useIsMobileDevice } from '@/hooks'

export function CartPage() {
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <CartDesktop />
      </div>
    )
  }

  return <CartDesktop />
}

