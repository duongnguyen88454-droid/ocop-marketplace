import { useEffect } from 'react'
import { useLocation } from 'react-router'

import { captureUtmFromSearch } from '../utils/analyticsSession'
import { trackEvent } from '../utils/analyticsTracker'

const INTERNAL_PORTAL_PREFIXES = ['/admin', '/seller']

// Hook tự động bắt UTM (khi có query) và chỉ ghi nhận PAGE_VIEW khi đổi trang (pathname thay đổi)
export function usePageTracking(): void {
  const location = useLocation()

  useEffect(() => {
    if (location.search) {
      captureUtmFromSearch(location.search)
    }
  }, [location.search])

  useEffect(() => {
    const isInternalPortal = INTERNAL_PORTAL_PREFIXES.some((prefix) =>
      location.pathname.startsWith(prefix),
    )
    if (isInternalPortal) return

    trackEvent({
      eventType: 'PAGE_VIEW',
      path: location.pathname,
    })
  }, [location.pathname])
}

