import { useIsMobileDevice } from '@/hooks'

import { PublicStoryDetailDesktop } from '../components/public/desktop/PublicStoryDetailDesktop'
import { PublicStoryDetailMobile } from '../components/public/mobile/PublicStoryDetailMobile'

// Trang chi tiết Câu chuyện OCOP (/stories/:slug)
export function PublicStoryDetailPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? (
    <PublicStoryDetailMobile />
  ) : (
    <PublicStoryDetailDesktop />
  )
}
