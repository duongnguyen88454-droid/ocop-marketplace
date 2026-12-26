import { CartDesktop } from '@/features/cart/components/desktop/CartDesktop'
import { CartMobile } from '@/features/cart/components/mobile/CartMobile'
import { useIsMobileDevice } from '@/hooks'

export function CartPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? <CartMobile /> : <CartDesktop />
}

