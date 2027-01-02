import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsProvincesQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsProvincesResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin xem bản đồ 34 tỉnh/thành theo góc nhìn `supply`, `demand` hoặc `traffic`.
 */
@Injectable()
export class GetAdminAnalyticsProvincesUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsProvincesQueryDto,
  ): Promise<AdminAnalyticsProvincesResponse> {
    const filters = await this.contextService.resolve(dto);
    const metric = dto.metric ?? 'supply';

    const items =
      metric === 'traffic'
        ? await this.trafficRepo.getProvinceTrafficMetrics(filters)
        : await this.commerceRepo.getProvinceMetrics(filters, metric);

    const maxValue = items.reduce(
      (max, item) => (item.value > max ? item.value : max),
      0,
    );

    return {
      metric,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      maxValue,
      items,
    };
  }
}
