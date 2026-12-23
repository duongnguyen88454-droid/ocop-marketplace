import { HomeDesktop } from '@/features/home'
import { useIsMobileDevice } from '@/hooks'

export function HomePage() {
  const isMobile = useIsMobileDevice()

  if (isMobile) {
    return <div className="mx-auto max-w-7xl px-4 py-6" />
  }

  return <HomeDesktop />
}
