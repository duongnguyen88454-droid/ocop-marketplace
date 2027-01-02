import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsFunnelResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin xem phễu chuyển đổi 5 tầng & hiệu quả nguồn Marketing (`ocop_analytics`).
 */
@Injectable()
export class GetAdminAnalyticsFunnelUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsFunnelResponse> {
    const filters = await this.contextService.resolve(dto);
    const { steps, channels } =
      await this.trafficRepo.getFunnelAndChannels(filters);

    return {
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      steps,
      channels,
    };
  }
}
