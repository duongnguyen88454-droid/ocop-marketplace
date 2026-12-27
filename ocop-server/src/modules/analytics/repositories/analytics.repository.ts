import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { Repository } from 'typeorm';
import { ANALYTICS_DB_CONNECTION } from '../../../config/analytics-database.config.js';
import { TrafficEvent } from '../entities/traffic-event.entity.js';
import type { NormalizedTrafficEvent } from '../interfaces/analytics-event.interface.js';

/**
 * Repository ghi dữ liệu hàng loạt (Bulk INSERT) vào database tách riêng `ocop_analytics`.
 */
@Injectable()
export class AnalyticsRepository {
  constructor(
    // Chỉ định rõ connection 'analytics' để TypeORM ghi đúng vào DB `ocop_analytics` thay vì `neondb`
    @InjectRepository(TrafficEvent, ANALYTICS_DB_CONNECTION)
    private readonly trafficEventRepo: Repository<TrafficEvent>,
  ) {}

  // Ghi toàn bộ mảng sự kiện bằng ĐÚNG 1 câu lệnh SQL Bulk INSERT (giảm tải round-trip tới Neon)
  async bulkInsertEvents(events: NormalizedTrafficEvent[]): Promise<void> {
    if (events.length === 0) return;

    await this.trafficEventRepo
      .createQueryBuilder()
      .insert()
      .into(TrafficEvent)
      .values(events as QueryDeepPartialEntity<TrafficEvent>[])
      .execute();
  }
}
