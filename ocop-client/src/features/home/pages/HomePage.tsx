import { HomeDesktop, HomeMobile } from '@/features/home'
import { useIsMobileDevice } from '@/hooks'

export function HomePage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? <HomeMobile /> : <HomeDesktop />
}
