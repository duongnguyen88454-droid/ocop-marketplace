import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ANALYTICS_DB_CONNECTION } from '../../config/analytics-database.config.js';
import { AnalyticsController } from './analytics.controller.js';
import { TrafficEvent } from './entities/traffic-event.entity.js';
import { AnalyticsRepository } from './repositories/analytics.repository.js';
import { AnalyticsBufferService } from './services/analytics-buffer.service.js';
import { IngestTrafficEventsUseCase } from './use-cases/ingest-traffic-events.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TrafficEvent], ANALYTICS_DB_CONNECTION),
  ],
  controllers: [AnalyticsController],
  providers: [
    AnalyticsRepository,
    AnalyticsBufferService,
    IngestTrafficEventsUseCase,
  ],
  exports: [AnalyticsBufferService],
})
export class AnalyticsModule {}

