import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import { DataSource, Repository } from 'typeorm';
import { ANALYTICS_DB_CONNECTION } from '../../../config/analytics-database.config.js';
import { TrafficEvent } from '../entities/traffic-event.entity.js';
import type {
  CartProductOwnerRow,
  NormalizedTrafficEvent,
} from '../interfaces/analytics-event.interface.js';

/**
 * Tra HTX sở hữu sản phẩm và ghi lô sự kiện POST /api/v1/analytics/events vào ocop_analytics.
 */
@Injectable()
export class AnalyticsRepository {
  constructor(
    @InjectDataSource() private readonly commerceDb: DataSource,
    // Chỉ định rõ connection 'analytics' để TypeORM ghi đúng vào DB `ocop_analytics` thay vì `neondb`
    @InjectRepository(TrafficEvent, ANALYTICS_DB_CONNECTION)
    private readonly trafficEventRepo: Repository<TrafficEvent>,
  ) {}

  // Tra một lần cho cả lô, không dùng mã HTX do trình duyệt khai báo để phân bổ lượt thêm giỏ.
  findCartProductOwners(productIds: string[]): Promise<CartProductOwnerRow[]> {
    return this.commerceDb.query<CartProductOwnerRow[]>(
      'SELECT id AS "productId", coop_id AS "coopId" FROM products WHERE id = ANY($1::uuid[])',
      [productIds],
    );
  }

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
