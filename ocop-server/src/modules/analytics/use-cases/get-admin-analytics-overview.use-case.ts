import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsOverviewResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin xem KPI tổng quan toàn sàn kết hợp 2 CSDL (`neondb` + `ocop_analytics`).
 */
@Injectable()
export class GetAdminAnalyticsOverviewUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsOverviewResponse> {
    const filters = await this.contextService.resolve(dto);
    const [commerce, traffic] = await Promise.all([
      this.commerceRepo.getOverviewMetrics(filters),
      this.trafficRepo.getTrafficOverview(filters),
    ]);

    return {
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      kpis: {
        ...commerce,
        ...traffic,
      },
    };
  }
}
