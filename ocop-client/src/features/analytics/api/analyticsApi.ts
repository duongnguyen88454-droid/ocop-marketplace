import { env } from '@/config/env'

import type { TrafficEventPayload } from '../types/analytics.types'

function getAnalyticsEndpoint(): string {
  const base = (env.apiBaseUrl ?? '/api/v1').replace(/\/+$/, '')
  return `${base}/analytics/events`
}

// Gửi batch sự kiện traffic ngầm xuống BE (POST /api/v1/analytics/events)
// Dùng fetch với keepalive: true để vừa hỗ trợ đầy đủ CORS cross-origin vừa gửi nốt được khi đóng/ẩn tab (< 64KB)
export function sendTrafficEvents(events: TrafficEventPayload[]): void {
  if (events.length === 0 || typeof window === 'undefined') return

  const url = getAnalyticsEndpoint()
  const body = JSON.stringify({ events })

  void fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'omit',
  }).catch(() => {
    // Analytics chạy nền — bỏ qua lỗi mạng im lặng để không ảnh hưởng trải nghiệm mua hàng
  })
}

