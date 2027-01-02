export const TRAFFIC_EVENT_TYPES = [
  'PAGE_VIEW',
  'PRODUCT_VIEW',
  'COOP_VIEW',
  'ADD_TO_CART',
  'CHECKOUT_START',
  'ORDER_COMPLETE',
  'QR_SCAN',
  'STORY_VIEW',
  'STORY_PRODUCT_CLICK',
  'STORY_COOP_CLICK',
  'COLLECTION_VIEW',
  'COLLECTION_PRODUCT_CLICK',
  'SEARCH',
] as const;

export const INTERNAL_SECURITY_EVENT_TYPES = [
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
] as const;

export type PublicTrafficEventType = (typeof TRAFFIC_EVENT_TYPES)[number];
export type InternalSecurityEventType =
  (typeof INTERNAL_SECURITY_EVENT_TYPES)[number];
export type TrafficEventType =
  | PublicTrafficEventType
  | InternalSecurityEventType;

export const TRAFFIC_DEVICE_TYPES = ['DESKTOP', 'MOBILE'] as const;

export type TrafficDeviceType = (typeof TRAFFIC_DEVICE_TYPES)[number];

export interface NormalizedTrafficEvent {
  occurredAt: Date;
  visitorId: string;
  sessionId: string;
  userId: string | null;
  eventType: TrafficEventType;
  path: string;
  referrer: string | null;
  productId: string | null;
  coopId: string | null;
  orderId: string | null;
  provinceCode: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  deviceType: TrafficDeviceType;
  metadata: Record<string, unknown> | null;
}

export interface CartProductOwnerRow {
  productId: string;
  coopId: string;
}

export interface IngestTrafficEventsResult {
  accepted: number;
  dropped: number;
}

