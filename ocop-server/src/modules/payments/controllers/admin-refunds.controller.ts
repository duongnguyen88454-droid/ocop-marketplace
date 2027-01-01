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
import { CompleteRefundDto } from '../dto/complete-refund.dto.js';
import { ListAdminRefundsQueryDto } from '../dto/list-admin-refunds.query.dto.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';
import { CompleteRefundUseCase } from '../use-cases/complete-refund.use-case.js';
import { ListAdminRefundsUseCase } from '../use-cases/list-admin-refunds.use-case.js';

/**
 * Controller quản lý hàng đợi phiếu hoàn tiền cho Quản trị viên (`/api/v1/admin/refunds`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.ADMIN)`.
 */
@Controller('admin/refunds')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminRefundsController {
  constructor(
    private readonly listAdminRefundsUseCase: ListAdminRefundsUseCase,
    private readonly completeRefundUseCase: CompleteRefundUseCase,
  ) {}

  // GET /api/v1/admin/refunds?status=PENDING&reasonType=...&page=1&limit=10 (Hàng đợi hoàn tiền)
  @Get()
  listRefunds(
    @Query() query: ListAdminRefundsQueryDto,
  ): Promise<PaginatedResult<RefundResponse>> {
    return this.listAdminRefundsUseCase.execute(query);
  }

  // POST /api/v1/admin/refunds/:refundId/complete (200 OK — Đánh dấu đã hoàn tiền kèm refundRef)
  @Post(':refundId/complete')
  @HttpCode(HttpStatus.OK)
  completeRefund(
    @CurrentUser() admin: User,
    @Param('refundId', ParseUUIDPipe) refundId: string,
    @Body() dto: CompleteRefundDto,
  ): Promise<RefundResponse> {
    return this.completeRefundUseCase.execute(admin.id, refundId, dto);
  }
}
