import { ReviewDisputeUseCase } from '../use-cases/review-dispute.use-case.js';
import {
  Body,
  Header,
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
  constructor(
    private readonly resolveDisputeUseCase: ResolveDisputeUseCase,
    private readonly review: ReviewDisputeUseCase,
  ) {}

  // POST /api/v1/admin/disputes/:disputeId/review (tiếp nhận, 409 nếu hồ sơ đã được nhận)
  @Post(':disputeId/review')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'private, no-store')
  receive(
    @CurrentUser() admin: User,
    @Param('disputeId', ParseUUIDPipe) id: string,
  ): Promise<DisputeResponse> {
    return this.review.execute(admin.id, id);
  }

  // POST /api/v1/admin/disputes/:disputeId/resolve (200 OK — Admin phân xử RELEASE / REFUND / PARTIAL_REFUND)
  @Post(':disputeId/resolve')
  @Header('Cache-Control', 'private, no-store')
  @HttpCode(HttpStatus.OK)
  resolveDispute(
    @CurrentUser() admin: User,
    @Param('disputeId', ParseUUIDPipe) disputeId: string,
    @Body() dto: ResolveDisputeDto,
  ): Promise<DisputeResponse> {
    return this.resolveDisputeUseCase.execute(admin.id, disputeId, dto);
  }
}
