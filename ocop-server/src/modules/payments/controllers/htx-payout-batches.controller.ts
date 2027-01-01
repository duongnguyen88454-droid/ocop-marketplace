import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentCooperative } from '../../../common/decorators/current-cooperative.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { Role } from '../../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { Cooperative } from '../../users/entities/cooperative.entity.js';
import { ListHtxPayoutBatchesQueryDto } from '../dto/list-payout-batches.query.dto.js';
import type {
  PayoutBatchDetailResponse,
  PayoutBatchResponse,
} from '../interfaces/payout-batch.interface.js';
import { GetPayoutBatchDetailUseCase } from '../use-cases/get-payout-batch-detail.use-case.js';
import { ListPayoutBatchesUseCase } from '../use-cases/list-payout-batches.use-case.js';

/**
 * Controller HTX theo dõi danh sách & chi tiết bảng kê đối soát tuần SOA của mình (`/api/v1/htx/payout-batches`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.HTX)` -> `ApprovedHtxGuard`.
 */
@Controller('htx/payout-batches')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxPayoutBatchesController {
  constructor(
    private readonly listPayoutBatchesUseCase: ListPayoutBatchesUseCase,
    private readonly getPayoutBatchDetailUseCase: GetPayoutBatchDetailUseCase,
  ) {}

  // GET /api/v1/htx/payout-batches?status=...&page=1&limit=10 (Danh sách bảng kê tuần của HTX)
  @Get()
  listMyBatches(
    @CurrentCooperative() cooperative: Cooperative,
    @Query() query: ListHtxPayoutBatchesQueryDto,
  ): Promise<PaginatedResult<PayoutBatchResponse>> {
    return this.listPayoutBatchesUseCase.execute(query, cooperative.id);
  }

  // GET /api/v1/htx/payout-batches/:batchId (Chi tiết bảng kê tuần SOA của HTX)
  @Get(':batchId')
  getMyBatchDetail(
    @CurrentCooperative() cooperative: Cooperative,
    @Param('batchId', ParseUUIDPipe) batchId: string,
  ): Promise<PayoutBatchDetailResponse> {
    return this.getPayoutBatchDetailUseCase.execute(batchId, cooperative.id);
  }
}
