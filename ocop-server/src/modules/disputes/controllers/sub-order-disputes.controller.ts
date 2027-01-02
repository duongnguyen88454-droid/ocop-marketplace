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
import { OpenDisputeDto } from '../dto/open-dispute.dto.js';
import type { DisputeResponse } from '../interfaces/dispute.interface.js';
import { OpenDisputeUseCase } from '../use-cases/open-dispute.use-case.js';

/**
 * Controller mở khiếu nại ODR phía Buyer trên đơn con (`/api/v1/sub-orders/:subOrderId/disputes`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.BUYER)`.
 */
@Controller('sub-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class SubOrderDisputesController {
  constructor(private readonly openDisputeUseCase: OpenDisputeUseCase) {}

  // POST /api/v1/sub-orders/:subOrderId/disputes (201 Created — Buyer mở khiếu nại trong 48h -> đóng băng SplitLedger)
  @Post(':subOrderId/disputes')
  @Header('Cache-Control', 'private, no-store')
  @HttpCode(HttpStatus.CREATED)
  openDispute(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
    @Body() dto: OpenDisputeDto,
  ): Promise<DisputeResponse> {
    return this.openDisputeUseCase.execute(user.id, subOrderId, dto);
  }
}
