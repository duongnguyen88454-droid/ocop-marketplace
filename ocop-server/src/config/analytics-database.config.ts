import { registerAs } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { TrafficEvent } from '../modules/analytics/entities/traffic-event.entity.js';

// Tên định danh cho kết nối TypeORM thứ 2 (dùng chung ở AppModule, AnalyticsModule và Repository)
export const ANALYTICS_DB_CONNECTION = 'analytics';

// Ưu tiên lấy ANALYTICS_DATABASE_URL; nếu chưa khai báo thì tự đổi tên DB của DATABASE_URL sang ocop_analytics
function resolveAnalyticsDatabaseUrl(): string {
  if (process.env.ANALYTICS_DATABASE_URL) {
    return process.env.ANALYTICS_DATABASE_URL;
  }

  const primaryUrl = process.env.DATABASE_URL;
  if (!primaryUrl) {
    throw new Error(
      'Missing required environment variable: ANALYTICS_DATABASE_URL (or DATABASE_URL)',
    );
  }

  return primaryUrl.replace(/\/[^/?]+(\?|$)/, '/ocop_analytics$1');
}

// Cấu hình kết nối riêng tới DB `ocop_analytics` (pool nhỏ max=5 để tách tải khỏi DB bán hàng `neondb`)
export default registerAs(
  'analyticsDatabase',
  (): TypeOrmModuleOptions => ({
    name: ANALYTICS_DB_CONNECTION,
    type: 'postgres',
    url: resolveAnalyticsDatabaseUrl(),
    ssl: { rejectUnauthorized: false },
    entities: [TrafficEvent],
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    extra: {
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      query_timeout: 10000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    },
  }),
);

