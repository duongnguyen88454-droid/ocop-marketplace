import type {
  TrafficDeviceType,
  UtmContext,
} from '../types/analytics.types'

const VISITOR_STORAGE_KEY = 'ocop_analytics_visitor_id'
const SESSION_STORAGE_KEY = 'ocop_analytics_session_id'
const UTM_STORAGE_KEY = 'ocop_analytics_utm'

function generateRandomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Mã định danh khách ẩn danh (lưu localStorage để phân biệt khách mới vs khách quay lại)
export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY)
    if (existing) return existing
    const next = generateRandomId()
    localStorage.setItem(VISITOR_STORAGE_KEY, next)
    return next
  } catch {
    return generateRandomId()
  }
}

// Mã phiên truy cập (lưu sessionStorage để gom chuỗi hành vi vẽ phễu chuyển đổi)
export function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (existing) return existing
    const next = generateRandomId()
    sessionStorage.setItem(SESSION_STORAGE_KEY, next)
    return next
  } catch {
    return generateRandomId()
  }
}

// Quét UTM từ query string (?utm_source=...&utm_medium=...&utm_campaign=...) và lưu suốt phiên
export function captureUtmFromSearch(search: string): UtmContext {
  const params = new URLSearchParams(search)
  const utmSource = params.get('utm_source')?.trim() || undefined
  const utmMedium = params.get('utm_medium')?.trim() || undefined
  const utmCampaign = params.get('utm_campaign')?.trim() || undefined

  if (utmSource || utmMedium || utmCampaign) {
    const next: UtmContext = { utmSource, utmMedium, utmCampaign }
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Bỏ qua lỗi private mode
    }
    return next
  }

  return getStoredUtm()
}

export function getStoredUtm(): UtmContext {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as UtmContext
  } catch {
    return {}
  }
}

export function getDeviceType(): TrafficDeviceType {
  if (typeof window === 'undefined') return 'DESKTOP'
  return window.innerWidth < 768 ? 'MOBILE' : 'DESKTOP'
}

