import { CheckoutDesktop } from '@/features/cart/components/desktop/CheckoutDesktop'
import { CheckoutMobile } from '@/features/cart/components/mobile/CheckoutMobile'
import { useIsMobileDevice } from '@/hooks'

export function CheckoutPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? <CheckoutMobile /> : <CheckoutDesktop />
}

