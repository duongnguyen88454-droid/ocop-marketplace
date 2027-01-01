import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { ResolvedAdminAnalyticsFilters } from '../interfaces/admin-analytics.interface.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { resolveAnalyticsFilters } from '../utils/analytics-filter.util.js';

/**
 * Service dùng chung chuẩn hóa bộ lọc Dashboard và đồng bộ `orderIdsFilter` xuyên 2 DB
 * khi Admin lọc chéo theo kênh Marketing (`STORY`, `COLLECTION`, `QR`, `SEARCH`, `DIRECT`, `utmSource`).
 */
@Injectable()
export class AdminAnalyticsContextService {
  constructor(
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async resolve(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<ResolvedAdminAnalyticsFilters> {
    const filters = resolveAnalyticsFilters(dto);
    if (filters.channelNormalized) {
      filters.orderIdsFilter =
        await this.trafficRepo.findOrderIdsByChannelFilter(filters);
    }
    return filters;
  }
}
