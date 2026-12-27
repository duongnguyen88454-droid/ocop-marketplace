import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { IngestTrafficEventsDto } from './dto/ingest-traffic-events.dto.js';
import type { IngestTrafficEventsResult } from './interfaces/analytics-event.interface.js';
import { IngestTrafficEventsUseCase } from './use-cases/ingest-traffic-events.use-case.js';

/**
 * Controller công khai tiếp nhận batch sự kiện traffic từ Frontend.
 * Trả về 202 Accepted ngay lập tức sau khi đẩy vào RAM buffer (không chặn client chờ DB).
 */
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly ingestTrafficEventsUseCase: IngestTrafficEventsUseCase,
  ) {}

  // POST /api/v1/analytics/events — Public (không cần JWT) để đo được cả khách vãng lai chưa đăng nhập.
  // Dùng HTTP 202 Accepted vì dữ liệu được tiếp nhận vào RAM buffer và ghi xuống DB bất đồng bộ.
  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  ingestEvents(
    @Body() dto: IngestTrafficEventsDto,
  ): IngestTrafficEventsResult {
    return this.ingestTrafficEventsUseCase.execute(dto);
  }
}

