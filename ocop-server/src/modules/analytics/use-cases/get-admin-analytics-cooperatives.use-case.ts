import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsCooperativesResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin xem dữ liệu Scatter Plot 4 góc phần tư hiệu suất HTX (`revenue` vs `fiveStarRate`).
 */
@Injectable()
export class GetAdminAnalyticsCooperativesUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsCooperativesResponse> {
    const filters = await this.contextService.resolve(dto);
    const { thresholds, items } =
      await this.commerceRepo.getCooperativeScatterMetrics(filters);

    return {
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      thresholds,
      items,
    };
  }
}
