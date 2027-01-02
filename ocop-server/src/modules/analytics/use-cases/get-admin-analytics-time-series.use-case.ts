import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsTimeSeriesQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsTimeSeriesResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin xem chuỗi thời gian doanh thu, phí sàn, số đơn & hủy đơn theo ngày/tuần.
 */
@Injectable()
export class GetAdminAnalyticsTimeSeriesUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsTimeSeriesQueryDto,
  ): Promise<AdminAnalyticsTimeSeriesResponse> {
    const filters = await this.contextService.resolve(dto);
    const granularity = dto.granularity ?? 'day';
    const series = await this.commerceRepo.getTimeSeriesMetrics(
      filters,
      granularity,
    );

    return {
      granularity,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      series,
    };
  }
}
