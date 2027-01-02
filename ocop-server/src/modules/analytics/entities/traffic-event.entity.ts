import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type {
  TrafficDeviceType,
  TrafficEventType,
} from '../interfaces/analytics-event.interface.js';

/**
 * Entity ánh xạ bảng `traffic_events` trên database tách riêng `ocop_analytics`.
 * Thiết kế theo mô hình First-party Analytics (PostHog / Umami / GA4):
 * - Tách `occurred_at` (thời điểm thực trên client) và `received_at` (thời điểm server ghi DB).
 * - Lưu cả `visitor_id` (khách mới/quay lại) và `session_id` (phễu chuyển đổi theo phiên).
 * - Không tạo khóa ngoại sang `neondb` để 2 DB hoàn toàn độc lập về tải ghi.
 */
@Entity('traffic_events')
@Index('idx_traffic_events_type_occurred', ['eventType', 'occurredAt'])
@Index('idx_traffic_events_session', ['sessionId', 'occurredAt'])
@Index('idx_traffic_events_coop_product', ['coopId', 'productId', 'occurredAt'])
@Index('idx_traffic_events_utm', ['utmSource', 'utmCampaign', 'occurredAt'])
export class TrafficEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @CreateDateColumn({ name: 'received_at', type: 'timestamptz' })
  receivedAt: Date;

  @Column({ name: 'visitor_id', type: 'varchar', length: 64 })
  visitorId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 64 })
  sessionId: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ name: 'event_type', type: 'varchar', length: 50 })
  eventType: TrafficEventType;

  @Column({ type: 'varchar', length: 500 })
  path: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  referrer: string | null;

  @Column({ name: 'product_id', type: 'uuid', nullable: true })
  productId: string | null;

  @Column({ name: 'coop_id', type: 'uuid', nullable: true })
  coopId: string | null;

  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId: string | null;

  @Column({
    name: 'province_code',
    type: 'varchar',
    length: 64,
    nullable: true,
  })
  provinceCode: string | null;

  @Column({ name: 'utm_source', type: 'varchar', length: 100, nullable: true })
  utmSource: string | null;

  @Column({ name: 'utm_medium', type: 'varchar', length: 100, nullable: true })
  utmMedium: string | null;

  @Column({
    name: 'utm_campaign',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  utmCampaign: string | null;

  @Column({ name: 'device_type', type: 'varchar', length: 16 })
  deviceType: TrafficDeviceType;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;
}

