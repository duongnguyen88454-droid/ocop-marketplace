import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsFilterQueryDto } from '../dto/htx-analytics-filter.query.dto.js';
import type { HtxAnalyticsFunnelAndDestinationsResponse } from '../interfaces/htx-analytics.interface.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';
import { HtxTrafficAnalyticsRepository } from '../repositories/htx-traffic-analytics.repository.js';
import { HtxAnalyticsContextService } from '../services/htx-analytics-context.service.js';

/**
 * Use Case: HTX xem phễu chuyển đổi sản phẩm, kênh Marketing thu hút đơn & phân bố tỉnh thành mua sỉ.
 */
@Injectable()
export class GetHtxAnalyticsFunnelAndDestinationsUseCase {
  constructor(
    private readonly contextService: HtxAnalyticsContextService,
    private readonly commerceRepo: HtxCommerceAnalyticsRepository,
    private readonly trafficRepo: HtxTrafficAnalyticsRepository,
  ) {}

  async execute(
    coopId: string,
    dto: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsFunnelAndDestinationsResponse> {
    const filters = await this.contextService.resolve(coopId, dto);

    const [funnelResult, destinations] = await Promise.all([
      this.trafficRepo.getFunnelAndChannels(filters),
      this.commerceRepo.getDestinationProvinceBreakdown(filters),
    ]);

    return {
      coopId,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      steps: funnelResult.steps,
      channels: funnelResult.channels,
      destinations,
    };
  }
}
