import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CurrentCooperative } from '../../common/decorators/current-cooperative.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { Cooperative } from '../users/entities/cooperative.entity.js';
import {
  HtxAnalyticsFilterQueryDto,
  HtxAnalyticsTimeSeriesQueryDto,
} from './dto/htx-analytics-filter.query.dto.js';
import type {
  HtxAnalyticsAlertsAndBatchesResponse,
  HtxAnalyticsFunnelAndDestinationsResponse,
  HtxAnalyticsOverviewResponse,
  HtxAnalyticsProductsResponse,
  HtxAnalyticsTimeSeriesResponse,
} from './interfaces/htx-analytics.interface.js';
import { GetHtxAnalyticsAlertsAndBatchesUseCase } from './use-cases/get-htx-analytics-alerts-and-batches.use-case.js';
import { GetHtxAnalyticsFunnelAndDestinationsUseCase } from './use-cases/get-htx-analytics-funnel-and-destinations.use-case.js';
import { GetHtxAnalyticsOverviewUseCase } from './use-cases/get-htx-analytics-overview.use-case.js';
import { GetHtxAnalyticsProductsUseCase } from './use-cases/get-htx-analytics-products.use-case.js';
import { GetHtxAnalyticsTimeSeriesUseCase } from './use-cases/get-htx-analytics-time-series.use-case.js';

/**
 * Controller Dashboard BI & Điều hành kho/đơn hàng dành cho Hợp tác xã (`/api/v1/htx/analytics`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.HTX)` -> `ApprovedHtxGuard` (đã gắn `request.cooperative`).
 * Toàn bộ truy vấn chỉ đọc dữ liệu thuộc đúng `cooperative.id` đang đăng nhập.
 */
@Controller('htx/analytics')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxAnalyticsController {
  constructor(
    private readonly getOverviewUseCase: GetHtxAnalyticsOverviewUseCase,
    private readonly getTimeSeriesUseCase: GetHtxAnalyticsTimeSeriesUseCase,
    private readonly getProductsUseCase: GetHtxAnalyticsProductsUseCase,
    private readonly getFunnelAndDestinationsUseCase: GetHtxAnalyticsFunnelAndDestinationsUseCase,
    private readonly getAlertsAndBatchesUseCase: GetHtxAnalyticsAlertsAndBatchesUseCase,
  ) {}

  // GET /api/v1/htx/analytics/overview (KPI doanh thu thuần, ví, đơn hàng, tồn lô & traffic 2-DB của HTX)
  @Get('overview')
  getOverview(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsOverviewResponse> {
    return this.getOverviewUseCase.execute(cooperative.id, query);
  }

  // GET /api/v1/htx/analytics/time-series?granularity=day|week (Xu hướng doanh thu thuần & đơn con của HTX)
  @Get('time-series')
  getTimeSeries(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: HtxAnalyticsTimeSeriesQueryDto,
  ): Promise<HtxAnalyticsTimeSeriesResponse> {
    return this.getTimeSeriesUseCase.execute(cooperative.id, query);
  }

  // GET /api/v1/htx/analytics/products (Hiệu suất doanh số, đánh giá, tồn kho FEFO & lượt xem từng sản phẩm)
  @Get('products')
  getProducts(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsProductsResponse> {
    return this.getProductsUseCase.execute(cooperative.id, query);
  }

  // GET /api/v1/htx/analytics/funnel-and-destinations (Phễu chuyển đổi, kênh Marketing & bản đồ tỉnh mua sỉ)
  @Get('funnel-and-destinations')
  getFunnelAndDestinations(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsFunnelAndDestinationsResponse> {
    return this.getFunnelAndDestinationsUseCase.execute(cooperative.id, query);
  }

  // GET /api/v1/htx/analytics/alerts-and-batches (Cảnh báo đơn chờ SLA 24h, lô cận/quá hạn, khiếu nại & escrow)
  @Get('alerts-and-batches')
  getAlertsAndBatches(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsAlertsAndBatchesResponse> {
    return this.getAlertsAndBatchesUseCase.execute(
      cooperative.id,
      query.productId,
    );
  }
}
