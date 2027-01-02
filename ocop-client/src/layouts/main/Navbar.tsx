import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'
import { useIsMobileDevice } from '@/hooks'

import { NavbarDesktop } from './desktop'
import { NavbarMobile } from './mobile'

// Thanh điều hướng chính (tự chọn render NavbarMobile hoặc NavbarDesktop theo thiết bị)
export function Navbar() {
  const user = useAppSelector(selectCurrentUser)
  const isMobile = useIsMobileDevice()

  return (
    <header className="sticky top-0 z-40 border-b border-primary-hover bg-linear-to-r from-primary-bright via-primary to-primary-bright text-primary-foreground shadow-sm">
      {isMobile ? (
        <NavbarMobile user={user} />
      ) : (
        <NavbarDesktop user={user} />
      )}
    </header>
  )
}
