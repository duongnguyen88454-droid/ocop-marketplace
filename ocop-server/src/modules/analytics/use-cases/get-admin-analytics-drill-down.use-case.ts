import { BadRequestException } from '@nestjs/common';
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
    // Bước 1: Chặn yêu cầu thiếu loại cảnh báo hoặc ngày nằm ngoài phạm vi (400).
    if (dto.type === 'security' && !dto.alertCategory) {
      throw new BadRequestException('Cần chọn loại cảnh báo');
    }
    if (dto.date && ((dto.from && dto.date < dto.from) || (dto.to && dto.date > dto.to))) {
      throw new BadRequestException('Ngày chi tiết nằm ngoài khoảng lọc');
    }
    // Bước 2: Dùng cùng một ngày cho cả hai CSDL và tất cả loại chi tiết.
    const filters = await this.contextService.resolve(
      dto.date ? { ...dto, from: dto.date, to: dto.date } : dto,
    );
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
