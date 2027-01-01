import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsFilterQueryDto } from '../dto/htx-analytics-filter.query.dto.js';
import type { HtxAnalyticsOverviewResponse } from '../interfaces/htx-analytics.interface.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';
import { HtxTrafficAnalyticsRepository } from '../repositories/htx-traffic-analytics.repository.js';
import { HtxAnalyticsContextService } from '../services/htx-analytics-context.service.js';

/**
 * Use Case: HTX xem KPI tổng quan gian hàng (Doanh thu thuần, Ví khả dụng/tạm giữ, Tồn lô FEFO & Traffic 2-DB).
 */
@Injectable()
export class GetHtxAnalyticsOverviewUseCase {
  constructor(
    private readonly contextService: HtxAnalyticsContextService,
    private readonly commerceRepo: HtxCommerceAnalyticsRepository,
    private readonly trafficRepo: HtxTrafficAnalyticsRepository,
  ) {}

  async execute(
    coopId: string,
    dto: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsOverviewResponse> {
    // Bước 1: Chuẩn hóa bộ lọc ngày UTC+7 và đồng bộ orderIdsFilter nếu lọc kênh Marketing
    const filters = await this.contextService.resolve(coopId, dto);

    // Bước 2: Truy vấn song song CSDL nghiệp vụ (neondb) và CSDL traffic (ocop_analytics)
    const [commerceResult, traffic] = await Promise.all([
      this.commerceRepo.getOverviewMetrics(filters),
      this.trafficRepo.getTrafficOverview(filters),
    ]);

    return {
      coopId,
      cooperativeName: commerceResult.cooperativeName,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      kpis: {
        ...commerceResult.metrics,
        ...traffic,
      },
    };
  }
}
