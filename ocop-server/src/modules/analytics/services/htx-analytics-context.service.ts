import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsFilterQueryDto } from '../dto/htx-analytics-filter.query.dto.js';
import type { ResolvedHtxAnalyticsFilters } from '../interfaces/htx-analytics.interface.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { resolveAnalyticsFilters } from '../utils/analytics-filter.util.js';

/**
 * Service chuẩn hóa bộ lọc Dashboard HTX Seller và đồng bộ `orderIdsFilter` từ `ocop_analytics`
 * khi HTX lọc chéo theo kênh Marketing (`STORY`, `COLLECTION`, `QR`, `SEARCH`, `DIRECT`).
 */
@Injectable()
export class HtxAnalyticsContextService {
  constructor(
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async resolve(
    coopId: string,
    dto: HtxAnalyticsFilterQueryDto,
  ): Promise<ResolvedHtxAnalyticsFilters> {
    const base = resolveAnalyticsFilters({
      from: dto.from,
      to: dto.to,
      coopId,
      channel: dto.channel,
      isPerishable: dto.isPerishable,
      ocopStar: dto.ocopStar,
    });

    const filters: ResolvedHtxAnalyticsFilters = {
      ...base,
      coopId,
      productId: dto.productId,
    };

    if (filters.channelNormalized) {
      filters.orderIdsFilter =
        await this.trafficRepo.findOrderIdsByChannelFilter(filters);
    }

    return filters;
  }
}
