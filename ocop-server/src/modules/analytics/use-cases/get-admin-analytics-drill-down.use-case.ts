import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsDrillDownQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsDrillDownResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Drill-down danh sách chi tiết Đơn hàng / Sản phẩm / Sự cố an toàn khi bấm vào biểu đồ.
 */
@Injectable()
export class GetAdminAnalyticsDrillDownUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsDrillDownQueryDto,
  ): Promise<AdminAnalyticsDrillDownResponse> {
    const filters = await this.contextService.resolve(dto);
    const page = dto.page ?? 1;

    if (
      dto.type === 'security' &&
      (dto.alertCategory === 'bot_traffic' ||
        dto.alertCategory === 'login_anomaly')
    ) {
      const { total, items } = await this.trafficRepo.getDrillDownSecurityLogs(
        filters,
        dto,
      );
      return { type: dto.type, page, total, items };
    }

    const { total, items } = await this.commerceRepo.getDrillDownItems(
      filters,
      dto,
    );
    return { type: dto.type, page, total, items };
  }
}
