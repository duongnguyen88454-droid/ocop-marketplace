import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsTimeSeriesQueryDto } from '../dto/htx-analytics-filter.query.dto.js';
import type { HtxAnalyticsTimeSeriesResponse } from '../interfaces/htx-analytics.interface.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';
import { HtxAnalyticsContextService } from '../services/htx-analytics-context.service.js';

/**
 * Use Case: HTX xem chuỗi thời gian doanh thu thuần, phí sàn và số đơn con theo ngày hoặc tuần.
 */
@Injectable()
export class GetHtxAnalyticsTimeSeriesUseCase {
  constructor(
    private readonly contextService: HtxAnalyticsContextService,
    private readonly commerceRepo: HtxCommerceAnalyticsRepository,
  ) {}

  async execute(
    coopId: string,
    dto: HtxAnalyticsTimeSeriesQueryDto,
  ): Promise<HtxAnalyticsTimeSeriesResponse> {
    const granularity = dto.granularity ?? 'day';
    const filters = await this.contextService.resolve(coopId, dto);
    const series = await this.commerceRepo.getTimeSeriesMetrics(
      filters,
      granularity,
    );

    return {
      coopId,
      granularity,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      series,
    };
  }
}
