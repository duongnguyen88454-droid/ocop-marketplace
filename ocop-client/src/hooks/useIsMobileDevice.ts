import { useEffect, useState } from 'react'

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    mobile?: boolean
  }
}

const MOBILE_UA_REGEX = /Mobi|Android|iPhone|iPod/i

function detectMobileDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false
  }

  const uaData = (navigator as NavigatorWithUAData).userAgentData
  if (typeof uaData?.mobile === 'boolean') {
    if (uaData.mobile) return true
  }

  if (MOBILE_UA_REGEX.test(navigator.userAgent)) {
    return true
  }

  return window.matchMedia('(pointer: coarse)').matches
}

// Hook nhận diện thiết bị điện thoại dựa trên phần cứng/trình duyệt (không kiểm tra chiều rộng màn hình)
export function useIsMobileDevice(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(detectMobileDevice)

  useEffect(() => {
    const pointerQuery = window.matchMedia('(pointer: coarse)')
    const handleChange = () => setIsMobile(detectMobileDevice())

    handleChange()
    pointerQuery.addEventListener('change', handleChange)
    return () => pointerQuery.removeEventListener('change', handleChange)
  }, [])

  return isMobile
}

