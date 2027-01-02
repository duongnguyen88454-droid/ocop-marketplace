import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import {
  AdminAnalyticsDrillDownQueryDto,
  AdminAnalyticsFilterQueryDto,
  AdminAnalyticsProvincesQueryDto,
  AdminAnalyticsTimeSeriesQueryDto,
} from './dto/admin-analytics-filter.query.dto.js';
import type {
  AdminAnalyticsCooperativesResponse,
  AdminAnalyticsDrillDownResponse,
  AdminAnalyticsFunnelResponse,
  AdminAnalyticsOverviewResponse,
  AdminAnalyticsProvincesResponse,
  AdminAnalyticsSecurityAlertsResponse,
  AdminAnalyticsTimeSeriesResponse,
} from './interfaces/admin-analytics.interface.js';
import { GetAdminAnalyticsCooperativesUseCase } from './use-cases/get-admin-analytics-cooperatives.use-case.js';
import { GetAdminAnalyticsDrillDownUseCase } from './use-cases/get-admin-analytics-drill-down.use-case.js';
import { GetAdminAnalyticsFunnelUseCase } from './use-cases/get-admin-analytics-funnel.use-case.js';
import { GetAdminAnalyticsOverviewUseCase } from './use-cases/get-admin-analytics-overview.use-case.js';
import { GetAdminAnalyticsProvincesUseCase } from './use-cases/get-admin-analytics-provinces.use-case.js';
import { GetAdminAnalyticsSecurityAlertsUseCase } from './use-cases/get-admin-analytics-security-alerts.use-case.js';
import { GetAdminAnalyticsTimeSeriesUseCase } from './use-cases/get-admin-analytics-time-series.use-case.js';

/**
 * Controller Dashboard BI & Giám sát An toàn vận hành cho Quản trị viên (`/api/v1/admin/analytics`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.ADMIN)`.
 * Hỗ trợ bộ lọc chéo (Cross-filtering) theo ngày `UTC+7`, vùng/tỉnh, HTX, kênh Marketing, hàng tươi/khô, sao OCOP.
 */
@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminAnalyticsController {
  constructor(
    private readonly getOverviewUseCase: GetAdminAnalyticsOverviewUseCase,
    private readonly getTimeSeriesUseCase: GetAdminAnalyticsTimeSeriesUseCase,
    private readonly getProvincesUseCase: GetAdminAnalyticsProvincesUseCase,
    private readonly getCooperativesUseCase: GetAdminAnalyticsCooperativesUseCase,
    private readonly getFunnelUseCase: GetAdminAnalyticsFunnelUseCase,
    private readonly getSecurityAlertsUseCase: GetAdminAnalyticsSecurityAlertsUseCase,
    private readonly getDrillDownUseCase: GetAdminAnalyticsDrillDownUseCase,
  ) {}

  // GET /api/v1/admin/analytics/overview (KPI tổng quan tài chính, vận hành & traffic 2-DB)
  @Get('overview')
  getOverview(
    @Query() query: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsOverviewResponse> {
    return this.getOverviewUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/time-series?granularity=day|week|month (Xu hướng doanh thu, phí sàn, đơn hàng)
  @Get('time-series')
  getTimeSeries(
    @Query() query: AdminAnalyticsTimeSeriesQueryDto,
  ): Promise<AdminAnalyticsTimeSeriesResponse> {
    return this.getTimeSeriesUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/provinces?metric=supply|demand|traffic (Bản đồ Choropleth 34 tỉnh VN)
  @Get('provinces')
  getProvinces(
    @Query() query: AdminAnalyticsProvincesQueryDto,
  ): Promise<AdminAnalyticsProvincesResponse> {
    return this.getProvincesUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/cooperatives (Scatter Plot 4 góc phần tư hiệu suất HTX)
  @Get('cooperatives')
  getCooperatives(
    @Query() query: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsCooperativesResponse> {
    return this.getCooperativesUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/funnel (Phễu chuyển đổi 5 bước & hiệu quả kênh Marketing)
  @Get('funnel')
  getFunnel(
    @Query() query: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsFunnelResponse> {
    return this.getFunnelUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/security-alerts (Giám sát lỗi thanh toán, hủy bất thường, click ảo, đăng nhập lạ)
  @Get('security-alerts')
  getSecurityAlerts(
    @Query() query: AdminAnalyticsFilterQueryDto,
  ): Promise<AdminAnalyticsSecurityAlertsResponse> {
    return this.getSecurityAlertsUseCase.execute(query);
  }

  // GET /api/v1/admin/analytics/drill-down?type=orders|products|security (Chi tiết phân trang khi bấm biểu đồ)
  @Get('drill-down')
  getDrillDown(
    @Query() query: AdminAnalyticsDrillDownQueryDto,
  ): Promise<AdminAnalyticsDrillDownResponse> {
    return this.getDrillDownUseCase.execute(query);
  }
}
