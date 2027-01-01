import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { User } from '../../users/entities/user.entity.js';
import { ResolveDisputeDto } from '../dto/resolve-dispute.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { ResolveDisputeUseCase } from '../use-cases/resolve-dispute.use-case.js';

/**
 * Controller phân xử khiếu nại ODR cho Quản trị viên (`/api/v1/admin/disputes`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.ADMIN)`.
 */
@Controller('admin/disputes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminDisputesController {
  constructor(private readonly resolveDisputeUseCase: ResolveDisputeUseCase) {}

  // POST /api/v1/admin/disputes/:disputeId/resolve (200 OK — Admin phân xử RELEASE / REFUND / PARTIAL_REFUND)
  @Post(':disputeId/resolve')
  @HttpCode(HttpStatus.OK)
  resolveDispute(
    @CurrentUser() admin: User,
    @Param('disputeId', ParseUUIDPipe) disputeId: string,
    @Body() dto: ResolveDisputeDto,
  ): Promise<DisputeResponse> {
    return this.resolveDisputeUseCase.execute(admin.id, disputeId, dto);
  }
}
