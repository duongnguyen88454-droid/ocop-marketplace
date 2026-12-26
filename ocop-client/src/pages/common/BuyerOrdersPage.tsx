import { BuyerOrdersDesktop } from '@/features/orders/components/desktop/BuyerOrdersDesktop'
import { BuyerOrdersMobile } from '@/features/orders/components/mobile/BuyerOrdersMobile'
import { useIsMobileDevice } from '@/hooks'

export function BuyerOrdersPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? <BuyerOrdersMobile /> : <BuyerOrdersDesktop />
}
