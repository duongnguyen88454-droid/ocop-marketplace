// Khớp 100% với DTO IngestTrafficEventsDto ở ocop-server/src/modules/analytics/

export type TrafficEventType =
  | 'PAGE_VIEW'
  | 'PRODUCT_VIEW'
  | 'COOP_VIEW'
  | 'ADD_TO_CART'
  | 'CHECKOUT_START'
  | 'ORDER_COMPLETE'
  | 'QR_SCAN'
  | 'STORY_VIEW'
  | 'STORY_PRODUCT_CLICK'
  | 'STORY_COOP_CLICK'
  | 'COLLECTION_VIEW'
  | 'COLLECTION_PRODUCT_CLICK'
  | 'SEARCH'

export type TrafficDeviceType = 'DESKTOP' | 'MOBILE'

export interface UtmContext {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
}

// Payload từng sự kiện gửi lên POST /api/v1/analytics/events
export interface TrafficEventPayload {
  occurredAt: string
  visitorId: string
  sessionId: string
  userId?: string
  eventType: TrafficEventType
  path: string
  referrer?: string
  productId?: string
  coopId?: string
  orderId?: string
  provinceCode?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  deviceType: TrafficDeviceType
  metadata?: Record<string, unknown>
}

// Dữ liệu gọn để các component/hook gọi trackEvent(...)
export interface TrackEventInput {
  eventType: TrafficEventType
  path?: string
  productId?: string
  coopId?: string
  orderId?: string
  provinceCode?: string
  metadata?: Record<string, unknown>
}

