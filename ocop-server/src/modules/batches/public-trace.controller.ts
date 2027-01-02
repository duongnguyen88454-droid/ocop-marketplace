import { Controller, Get, Param } from '@nestjs/common';
import type { BatchTraceDetail } from './interfaces/batch.interface.js';
import { GetBatchTraceUseCase } from './use-cases/get-batch-trace.use-case.js';

/**
 * Controller công khai (không cần đăng nhập) phục vụ quét mã QR truy xuất nguồn gốc (`/api/v1/trace/:batchCode`).
 */
@Controller('trace')
export class PublicTraceController {
  constructor(private readonly getBatchTraceUseCase: GetBatchTraceUseCase) {}

  // GET /api/v1/trace/:batchCode
  @Get(':batchCode')
  getBatchTrace(@Param('batchCode') batchCode: string): Promise<BatchTraceDetail> {
    return this.getBatchTraceUseCase.execute(batchCode);
  }
}

