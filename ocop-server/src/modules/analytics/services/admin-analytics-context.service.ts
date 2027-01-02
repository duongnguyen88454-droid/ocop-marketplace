import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { ResolvedAdminAnalyticsFilters } from '../interfaces/admin-analytics.interface.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { resolveAnalyticsFilters } from '../utils/analytics-filter.util.js';

/**
 * Service dùng chung chuẩn hóa bộ lọc Dashboard và đồng bộ `orderIdsFilter` xuyên 2 DB
 * khi Admin lọc chéo theo kênh Marketing (`STORY`, `COLLECTION`, `QR`, `SEARCH`, `DIRECT`, `utmSource`).
 */
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';

/** Chuẩn hóa phạm vi lọc cho các truy vấn /api/v1/admin/analytics trên hai CSDL. */
@Injectable()
export class AdminAnalyticsContextService {
  constructor(
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
  ) {}

  async resolve(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<ResolvedAdminAnalyticsFilters> {
    const filters = resolveAnalyticsFilters(dto);
    // Bước 1: Giữ cả tập rỗng để không trả nhầm dữ liệu toàn sàn.
    if (filters.categoryId || filters.ocopStar || filters.isPerishable !== undefined) {
      filters.productIds = await this.commerceRepo.findProductIds(filters);
    }
    // Bước 2: Giới hạn đơn hàng theo phiên truy cập của kênh đã chọn.
    if (filters.channelNormalized) {
      filters.orderIdsFilter =
        await this.trafficRepo.findOrderIdsByChannelFilter(filters);
    }
    return filters;
  }
}
