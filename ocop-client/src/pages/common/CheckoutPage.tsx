import { CheckoutDesktop } from '@/features/cart/components/desktop/CheckoutDesktop'
import { useIsMobileDevice } from '@/hooks'

export function CheckoutPage() {
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <CheckoutDesktop />
      </div>
    )
  }

  return <CheckoutDesktop />
}

