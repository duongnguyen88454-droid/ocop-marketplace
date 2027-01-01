import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { User } from '../../users/entities/user.entity.js';
import { CancelPayoutBatchDto } from '../dto/cancel-payout-batch.dto.js';
import { GeneratePayoutBatchesDto } from '../dto/generate-payout-batches.dto.js';
import { ListAdminPayoutBatchesQueryDto } from '../dto/list-payout-batches.query.dto.js';
import { MarkPayoutBatchPaidDto } from '../dto/mark-payout-batch-paid.dto.js';
import type {
  GeneratePayoutBatchesResponse,
  PayoutBatchDetailResponse,
  PayoutBatchResponse,
} from '../interfaces/payout-batch.interface.js';
import { CancelPayoutBatchUseCase } from '../use-cases/cancel-payout-batch.use-case.js';
import { GeneratePayoutBatchesUseCase } from '../use-cases/generate-payout-batches.use-case.js';
import { GetPayoutBatchDetailUseCase } from '../use-cases/get-payout-batch-detail.use-case.js';
import { ListPayoutBatchesUseCase } from '../use-cases/list-payout-batches.use-case.js';
import { MarkPayoutBatchPaidUseCase } from '../use-cases/mark-payout-batch-paid.use-case.js';

/**
 * Controller Quản trị viên vận hành Weekly Batch Payout & Bảng kê đối soát tuần SOA (`/api/v1/admin/payout-batches`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.ADMIN)`.
 */
@Controller('admin/payout-batches')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminPayoutBatchesController {
  constructor(
    private readonly generatePayoutBatchesUseCase: GeneratePayoutBatchesUseCase,
    private readonly listPayoutBatchesUseCase: ListPayoutBatchesUseCase,
    private readonly getPayoutBatchDetailUseCase: GetPayoutBatchDetailUseCase,
    private readonly markPayoutBatchPaidUseCase: MarkPayoutBatchPaidUseCase,
    private readonly cancelPayoutBatchUseCase: CancelPayoutBatchUseCase,
  ) {}

  // POST /api/v1/admin/payout-batches/generate (201 Created — Chốt kỳ đối soát tuần & trừ wallet_balance lập lệnh chi trả)
  @Post('generate')
  @HttpCode(HttpStatus.CREATED)
  generateBatches(
    @CurrentUser() admin: User,
    @Body() dto: GeneratePayoutBatchesDto,
  ): Promise<GeneratePayoutBatchesResponse> {
    return this.generatePayoutBatchesUseCase.execute(admin.id, dto);
  }

  // GET /api/v1/admin/payout-batches?status=...&coopId=...&page=1&limit=10 (Danh sách bảng kê SOA)
  @Get()
  listBatches(
    @Query() query: ListAdminPayoutBatchesQueryDto,
  ): Promise<PaginatedResult<PayoutBatchResponse>> {
    return this.listPayoutBatchesUseCase.execute(query);
  }

  // GET /api/v1/admin/payout-batches/:batchId (Chi tiết bảng kê đối soát SOA theo kỳ)
  @Get(':batchId')
  getBatchDetail(
    @Param('batchId', ParseUUIDPipe) batchId: string,
  ): Promise<PayoutBatchDetailResponse> {
    return this.getPayoutBatchDetailUseCase.execute(batchId);
  }

  // POST /api/v1/admin/payout-batches/:batchId/mark-paid (200 OK — Xác nhận đã chuyển khoản UNC kèm bankRef)
  @Post(':batchId/mark-paid')
  @HttpCode(HttpStatus.OK)
  markPaid(
    @CurrentUser() admin: User,
    @Param('batchId', ParseUUIDPipe) batchId: string,
    @Body() dto: MarkPayoutBatchPaidDto,
  ): Promise<PayoutBatchResponse> {
    return this.markPayoutBatchPaidUseCase.execute(admin.id, batchId, dto);
  }

  // POST /api/v1/admin/payout-batches/:batchId/cancel (200 OK — Hủy lệnh chưa chuyển & hoàn tiền PAYOUT_REVERSAL)
  @Post(':batchId/cancel')
  @HttpCode(HttpStatus.OK)
  cancelBatch(
    @CurrentUser() admin: User,
    @Param('batchId', ParseUUIDPipe) batchId: string,
    @Body() dto: CancelPayoutBatchDto,
  ): Promise<PayoutBatchResponse> {
    return this.cancelPayoutBatchUseCase.execute(admin.id, batchId, dto);
  }
}
