import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ANALYTICS_DB_CONNECTION } from '../../config/analytics-database.config.js';
import { AuthModule } from '../auth/auth.module.js';
import { CooperativesModule } from '../cooperatives/cooperatives.module.js';
import { UsersModule } from '../users/users.module.js';
import { AdminAnalyticsController } from './admin-analytics.controller.js';
import { AnalyticsController } from './analytics.controller.js';
import { TrafficEvent } from './entities/traffic-event.entity.js';
import { HtxAnalyticsController } from './htx-analytics.controller.js';
import { AdminCommerceAnalyticsRepository } from './repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from './repositories/admin-traffic-analytics.repository.js';
import { AnalyticsRepository } from './repositories/analytics.repository.js';
import { HtxCommerceAnalyticsRepository } from './repositories/htx-commerce-analytics.repository.js';
import { HtxTrafficAnalyticsRepository } from './repositories/htx-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from './services/admin-analytics-context.service.js';
import { AnalyticsBufferService } from './services/analytics-buffer.service.js';
import { HtxAnalyticsContextService } from './services/htx-analytics-context.service.js';
import { GetAdminAnalyticsCooperativesUseCase } from './use-cases/get-admin-analytics-cooperatives.use-case.js';
import { GetAdminAnalyticsDrillDownUseCase } from './use-cases/get-admin-analytics-drill-down.use-case.js';
import { GetAdminAnalyticsFunnelUseCase } from './use-cases/get-admin-analytics-funnel.use-case.js';
import { GetAdminAnalyticsOverviewUseCase } from './use-cases/get-admin-analytics-overview.use-case.js';
import { GetAdminAnalyticsProvincesUseCase } from './use-cases/get-admin-analytics-provinces.use-case.js';
import { GetAdminAnalyticsSecurityAlertsUseCase } from './use-cases/get-admin-analytics-security-alerts.use-case.js';
import { GetAdminAnalyticsTimeSeriesUseCase } from './use-cases/get-admin-analytics-time-series.use-case.js';
import { GetHtxAnalyticsAlertsAndBatchesUseCase } from './use-cases/get-htx-analytics-alerts-and-batches.use-case.js';
import { GetHtxAnalyticsFunnelAndDestinationsUseCase } from './use-cases/get-htx-analytics-funnel-and-destinations.use-case.js';
import { GetHtxAnalyticsOverviewUseCase } from './use-cases/get-htx-analytics-overview.use-case.js';
import { GetHtxAnalyticsProductsUseCase } from './use-cases/get-htx-analytics-products.use-case.js';
import { GetHtxAnalyticsTimeSeriesUseCase } from './use-cases/get-htx-analytics-time-series.use-case.js';
import { IngestTrafficEventsUseCase } from './use-cases/ingest-traffic-events.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TrafficEvent], ANALYTICS_DB_CONNECTION),
    forwardRef(() => AuthModule),
    forwardRef(() => UsersModule),
    forwardRef(() => CooperativesModule),
  ],
  controllers: [
    AnalyticsController,
    AdminAnalyticsController,
    HtxAnalyticsController,
  ],
  providers: [
    AnalyticsRepository,
    AnalyticsBufferService,
    IngestTrafficEventsUseCase,
    AdminCommerceAnalyticsRepository,
    AdminTrafficAnalyticsRepository,
    AdminAnalyticsContextService,
    GetAdminAnalyticsOverviewUseCase,
    GetAdminAnalyticsTimeSeriesUseCase,
    GetAdminAnalyticsProvincesUseCase,
    GetAdminAnalyticsCooperativesUseCase,
    GetAdminAnalyticsFunnelUseCase,
    GetAdminAnalyticsSecurityAlertsUseCase,
    GetAdminAnalyticsDrillDownUseCase,
    HtxCommerceAnalyticsRepository,
    HtxTrafficAnalyticsRepository,
    HtxAnalyticsContextService,
    GetHtxAnalyticsOverviewUseCase,
    GetHtxAnalyticsTimeSeriesUseCase,
    GetHtxAnalyticsProductsUseCase,
    GetHtxAnalyticsFunnelAndDestinationsUseCase,
    GetHtxAnalyticsAlertsAndBatchesUseCase,
  ],
  exports: [AnalyticsBufferService],
})
export class AnalyticsModule {}
