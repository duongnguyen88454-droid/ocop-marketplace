import { store } from '@/app/store'

import { sendTrafficEvents } from '../api/analyticsApi'
import type {
  TrackEventInput,
  TrafficEventPayload,
} from '../types/analytics.types'
import {
  getDeviceType,
  getOrCreateSessionId,
  getOrCreateVisitorId,
  getStoredUtm,
} from './analyticsSession'

// Thông số gom sự kiện phía Frontend (10 events hoặc 5 giây, xả ngay khi đóng/ẩn tab)
const FE_BATCH_SIZE = 10
const FE_FLUSH_INTERVAL_MS = 5_000
const DEDUPE_WINDOW_MS = 1_500

const queue: TrafficEventPayload[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null
let listenersAttached = false
let lastEventKey = ''
let lastEventTime = 0

function scheduleFlush(): void {
  if (flushTimer !== null) return
  flushTimer = setTimeout(() => {
    flushTimer = null
    flushAnalytics()
  }, FE_FLUSH_INTERVAL_MS)
}

function ensureLifecycleListeners(): void {
  if (listenersAttached || typeof window === 'undefined') return
  listenersAttached = true

  // Khi người dùng chuyển tab hoặc thu nhỏ trình duyệt -> xả ngay (keepalive)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushAnalytics()
    }
  })

  // Khi đóng tab hoặc điều hướng rời trang -> xả nốt sự kiện cuối
  window.addEventListener('pagehide', () => {
    flushAnalytics()
  })
}

// Xả toàn bộ hàng đợi sự kiện hiện có lên Backend
export function flushAnalytics(): void {
  if (flushTimer !== null) {
    clearTimeout(flushTimer)
    flushTimer = null
  }
  if (queue.length === 0) return

  const batch = queue.splice(0, queue.length)
  sendTrafficEvents(batch)
}

// Ghi nhận 1 sự kiện hành vi vào hàng đợi RAM (có chống trùng lặp cho React 19 StrictMode)
export function trackEvent(
  input: TrackEventInput,
  options?: { immediate?: boolean },
): void {
  if (typeof window === 'undefined') return
  ensureLifecycleListeners()

  const path = input.path ?? `${window.location.pathname}${window.location.search}`
  const dedupeKey = `${input.eventType}|${path}|${input.productId ?? ''}|${input.coopId ?? ''}|${input.orderId ?? ''}`
  const now = Date.now()

  // Bỏ qua sự kiện trùng y hệt trong 1.5 giây (tránh React StrictMode dev bắn 2 lần)
  if (dedupeKey === lastEventKey && now - lastEventTime < DEDUPE_WINDOW_MS) {
    return
  }
  lastEventKey = dedupeKey
  lastEventTime = now

  const utm = getStoredUtm()
  const currentUserId = store.getState().auth.user?.id
  const rawReferrer = document.referrer?.trim()

  const payload: TrafficEventPayload = {
    occurredAt: new Date(now).toISOString(),
    visitorId: getOrCreateVisitorId(),
    sessionId: getOrCreateSessionId(),
    ...(currentUserId ? { userId: currentUserId } : {}),
    eventType: input.eventType,
    path: path.slice(0, 500),
    ...(rawReferrer ? { referrer: rawReferrer.slice(0, 500) } : {}),
    ...(input.productId ? { productId: input.productId } : {}),
    ...(input.coopId ? { coopId: input.coopId } : {}),
    ...(input.orderId ? { orderId: input.orderId } : {}),
    ...(input.provinceCode ? { provinceCode: input.provinceCode } : {}),
    ...(utm.utmSource ? { utmSource: utm.utmSource } : {}),
    ...(utm.utmMedium ? { utmMedium: utm.utmMedium } : {}),
    ...(utm.utmCampaign ? { utmCampaign: utm.utmCampaign } : {}),
    deviceType: getDeviceType(),
    ...(input.metadata ? { metadata: input.metadata } : {}),
  }

  queue.push(payload)

  if (options?.immediate || queue.length >= FE_BATCH_SIZE) {
    flushAnalytics()
    return
  }

  scheduleFlush()
}

