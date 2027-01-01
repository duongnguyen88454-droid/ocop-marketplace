import { Injectable } from '@nestjs/common';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { AdminAnalyticsSecurityAlertsResponse } from '../interfaces/admin-analytics.interface.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';

/**
 * Use Case: Admin giám sát An toàn vận hành (lỗi thanh toán, hủy đơn bất thường, click ảo & đăng nhập lạ).
 */
@Injectable()
export class GetAdminAnalyticsSecurityAlertsUseCase {
  constructor(
    private readonly contextService: AdminAnalyticsContextService,
    private readonly commerceRepo: AdminCommerceAnalyticsRepository,
    private readonly trafficRepo: AdminTrafficAnalyticsRepository,
  ) {}

  async execute(
    dto: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsSecurityAlertsResponse> {
    const filters = await this.contextService.resolve(dto);
    const [commerceAlerts, trafficAlerts] = await Promise.all([
      this.commerceRepo.getSecurityAlerts(filters),
      this.trafficRepo.getSecurityTrafficAlerts(filters),
    ]);

    return {
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      paymentSummary: commerceAlerts.paymentSummary,
      highCancelCooperatives: commerceAlerts.highCancelCooperatives,
      botTrafficAlerts: trafficAlerts.botTrafficAlerts,
      loginAnomalyAlerts: [
        ...trafficAlerts.loginFailedAlerts,
        ...commerceAlerts.tokenIpAnomalies,
      ],
    };
  }
}
