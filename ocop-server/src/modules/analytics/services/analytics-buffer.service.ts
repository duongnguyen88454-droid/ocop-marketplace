import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import type {
  IngestTrafficEventsResult,
  InternalSecurityEventType,
  NormalizedTrafficEvent,
  TrafficDeviceType,
} from '../interfaces/analytics-event.interface.js';
import { AnalyticsRepository } from '../repositories/analytics.repository.js';

// Ngưỡng gom sự kiện trên RAM server (có thể nâng batchSize lên 200-500 khi traffic lớn)
export const ANALYTICS_BUFFER_CONFIG = {
  batchSize: 100, // Đủ 100 sự kiện sẽ xả ngay xuống DB bằng 1 câu Bulk INSERT
  flushIntervalMs: 5_000, // Hoặc tự xả định kỳ mỗi 5 giây nếu chưa đủ 100 sự kiện
  maxBufferSize: 5_000, // Giới hạn trần RAM để không sập server nếu DB gián đoạn
} as const;

/**
 * Gom sự kiện POST /api/v1/analytics/events và xác minh HTX trước khi ghi vào ocop_analytics.
 */
@Injectable()
export class AnalyticsBufferService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AnalyticsBufferService.name);
  private readonly buffer: NormalizedTrafficEvent[] = [];
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  // Cờ khóa chống 2 lệnh flush chạy chồng lên nhau gây ghi trùng hoặc nghẽn connection pool
  private isFlushing = false;

  constructor(private readonly analyticsRepository: AnalyticsRepository) {}

  // Bước 1 (Khi server khởi động): bật bộ đếm xả buffer định kỳ mỗi 5 giây
  onModuleInit(): void {
    this.flushTimer = setInterval(() => {
      void this.flush();
    }, ANALYTICS_BUFFER_CONFIG.flushIntervalMs);
    // unref() giúp timer này không chặn tiến trình Node.js khi cần thoát gọn
    this.flushTimer.unref?.();
  }

  // Bước 2 (Khi tắt server): hủy timer và xả sạch toàn bộ sự kiện còn tồn trong RAM
  async onModuleDestroy(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    await this.flush(true);
  }

  // Bước 3 (Khi có request từ FE): nhận sự kiện vào RAM ngay (~1ms), không bắt client chờ DB
  enqueue(events: NormalizedTrafficEvent[]): IngestTrafficEventsResult {
    // Tính số chỗ trống còn lại để không vượt quá trần maxBufferSize
    const availableSlots = Math.max(
      0,
      ANALYTICS_BUFFER_CONFIG.maxBufferSize - this.buffer.length,
    );
    const toAccept = events.slice(0, availableSlots);
    const dropped = events.length - toAccept.length;

    if (toAccept.length > 0) {
      this.buffer.push(...toAccept);
    }

    if (dropped > 0) {
      this.logger.warn(
        `Analytics buffer full (${ANALYTICS_BUFFER_CONFIG.maxBufferSize}), dropped ${dropped} events`,
      );
    }

    // Nếu buffer đã chạm ngưỡng 100 sự kiện -> kích hoạt xả ngay lập tức, không cần đợi 5 giây
    if (this.buffer.length >= ANALYTICS_BUFFER_CONFIG.batchSize) {
      void this.flush();
    }

    return { accepted: toAccept.length, dropped };
  }

  // Bước 3B (Nội bộ server): ghi sự kiện bảo mật đăng nhập (LOGIN_SUCCESS / LOGIN_FAILED) vào buffer ocop_analytics
  trackSecurityEvent(input: {
    eventType: InternalSecurityEventType;
    email: string;
    userId?: string | null;
    ipAddress?: string | null;
    userAgent?: string | null;
    reason?: string | null;
  }): void {
    const ua = input.userAgent?.toLowerCase() ?? '';
    const deviceType: TrafficDeviceType =
      /mobile|android|iphone|ipad/.test(ua) ? 'MOBILE' : 'DESKTOP';
    const ip = input.ipAddress?.trim() || 'unknown';
    const now = new Date();

    this.enqueue([
      {
        occurredAt: now,
        visitorId: `ip:${ip}`.slice(0, 64),
        sessionId: `auth:${ip}:${now.toISOString().slice(0, 16)}`.slice(0, 64),
        userId: input.userId ?? null,
        eventType: input.eventType,
        path: '/api/v1/auth/login',
        referrer: null,
        productId: null,
        coopId: null,
        orderId: null,
        provinceCode: null,
        utmSource: 'auth',
        utmMedium: input.eventType === 'LOGIN_FAILED' ? 'failed' : 'success',
        utmCampaign: input.reason ?? null,
        deviceType,
        metadata: {
          email: input.email.trim().toLowerCase(),
          ipAddress: ip,
          userAgent: input.userAgent ?? null,
          reason: input.reason ?? null,
        },
      },
    ]);
  }

  // Gắn đúng HTX cho lượt thêm giỏ, kể cả khi client gửi thiếu hoặc sai coopId.
  private async resolveCartOwners(batch: NormalizedTrafficEvent[]): Promise<void> {
    const cartEvents = batch.filter((event) => event.eventType === 'ADD_TO_CART');
    if (!cartEvents.length) return;

    const ids = new Set<string>();
    for (const event of cartEvents) {
      if (event.productId) ids.add(event.productId.toLowerCase());
    }
    const rows = ids.size
      ? await this.analyticsRepository.findCartProductOwners([...ids])
      : [];
    const owners = new Map(rows.map((row) => [row.productId, row.coopId]));
    for (const event of cartEvents) {
      // Không quy lượt cho HTX bất kỳ nếu sản phẩm không còn tồn tại.
      event.coopId = owners.get(event.productId?.toLowerCase() ?? '') ?? null;
    }
  }

  // Bước 4: Xác minh chủ sản phẩm rồi ghi toàn bộ lô bằng một câu INSERT.
  async flush(drainAll = false): Promise<void> {
    if (this.isFlushing || this.buffer.length === 0) return;

    this.isFlushing = true;
    try {
      while (this.buffer.length > 0) {
        // splice(0, 100) lấy 100 phần tử đầu và xóa khỏi buffer để request mới vẫn push song song được
        const batch = this.buffer.splice(0, ANALYTICS_BUFFER_CONFIG.batchSize);
        try {
          await this.resolveCartOwners(batch);
          await this.analyticsRepository.bulkInsertEvents(batch);
        } catch (err) {
          // Nếu DB lỗi tạm thời -> đẩy ngược batch về đầu buffer (trong giới hạn RAM) để lần sau ghi lại
          const remainingCap = Math.max(
            0,
            ANALYTICS_BUFFER_CONFIG.maxBufferSize - this.buffer.length,
          );
          if (remainingCap > 0) {
            this.buffer.unshift(...batch.slice(0, remainingCap));
          }
          this.logger.error(
            `Failed to flush ${batch.length} traffic events to ocop_analytics`,
            err instanceof Error ? err.stack : String(err),
          );
          break;
        }

        // Ở chế độ chạy bình thường: nếu phần còn lại < 100 thì dừng, chờ timer 5 giây hoặc thêm event mới
        if (!drainAll && this.buffer.length < ANALYTICS_BUFFER_CONFIG.batchSize) {
          break;
        }
      }
    } finally {
      this.isFlushing = false;
    }
  }
}

