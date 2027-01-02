import { Injectable } from '@nestjs/common';
import type {
  IngestTrafficEventsDto,
  TrafficEventItemDto,
} from '../dto/ingest-traffic-events.dto.js';
import type {
  IngestTrafficEventsResult,
  NormalizedTrafficEvent,
} from '../interfaces/analytics-event.interface.js';
import { AnalyticsBufferService } from '../services/analytics-buffer.service.js';

const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000; // Chặn đồng hồ máy khách chạy nhanh quá 5 phút
const MAX_PAST_AGE_MS = 30 * 24 * 60 * 60 * 1000; // Chặn timestamp giả mạo lùi quá 30 ngày

// Chuẩn hóa thời điểm sự kiện xảy ra trên máy khách; nếu không hợp lệ hoặc lệch giờ quá xa thì lấy giờ server
function resolveOccurredAt(raw?: string): Date {
  const now = Date.now();
  if (!raw) return new Date(now);
  const parsed = Date.parse(raw);
  if (!Number.isFinite(parsed)) return new Date(now);
  if (parsed > now + MAX_CLOCK_SKEW_MS || parsed < now - MAX_PAST_AGE_MS) {
    return new Date(now);
  }
  return new Date(parsed);
}

// Làm sạch khoảng trắng và chuyển các trường rỗng/undefined thành null trước khi lưu vào PostgreSQL
function normalizeEvent(item: TrafficEventItemDto): NormalizedTrafficEvent {
  return {
    occurredAt: resolveOccurredAt(item.occurredAt),
    visitorId: item.visitorId.trim(),
    sessionId: item.sessionId.trim(),
    userId: item.userId ?? null,
    eventType: item.eventType,
    path: item.path.trim(),
    referrer: item.referrer?.trim() || null,
    productId: item.productId ?? null,
    coopId: item.coopId ?? null,
    orderId: item.orderId ?? null,
    provinceCode: item.provinceCode?.trim() || null,
    utmSource: item.utmSource?.trim() || null,
    utmMedium: item.utmMedium?.trim() || null,
    utmCampaign: item.utmCampaign?.trim() || null,
    deviceType: item.deviceType,
    metadata: item.metadata ?? null,
  };
}

/**
 * Use case tiếp nhận batch sự kiện từ Controller -> chuẩn hóa -> đẩy vào RAM buffer (không chặn DB).
 */
@Injectable()
export class IngestTrafficEventsUseCase {
  constructor(private readonly bufferService: AnalyticsBufferService) {}

  execute(dto: IngestTrafficEventsDto): IngestTrafficEventsResult {
    const normalized = dto.events.map(normalizeEvent);
    return this.bufferService.enqueue(normalized);
  }
}

