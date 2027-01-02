import { useIsMobileDevice } from '@/hooks'

import { PublicStoriesCatalogDesktop } from '../components/public/desktop/PublicStoriesCatalogDesktop'
import { PublicStoriesCatalogMobile } from '../components/public/mobile/PublicStoriesCatalogMobile'

// Trang Tạp chí Câu chuyện Đặc sản 3 Miền (/stories)
export function PublicStoriesPage() {
  const isMobile = useIsMobileDevice()

  return isMobile ? (
    <PublicStoriesCatalogMobile />
  ) : (
    <PublicStoriesCatalogDesktop />
  )
}
