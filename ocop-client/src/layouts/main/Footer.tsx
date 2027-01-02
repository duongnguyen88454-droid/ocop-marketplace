import backgroundFooter from '@/assets/images/background_footer.webp'
import { useIsMobileDevice } from '@/hooks'

import { FooterDesktop } from './desktop'
import { FooterMobile } from './mobile'

// Chân trang chính (tự chọn render FooterMobile hoặc FooterDesktop theo thiết bị)
export function Footer() {
  const isMobile = useIsMobileDevice()

  return (
    <footer
      className={`relative overflow-hidden ${!isMobile ? "border-t" : ""} border-border bg-cover bg-bottom bg-no-repeat text-foreground`}
      style={{ backgroundImage: `url(${backgroundFooter})` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/90 via-background/60 to-background/25"
      />

      {isMobile ? <FooterMobile /> : <FooterDesktop />}
    </footer>
  )
}
