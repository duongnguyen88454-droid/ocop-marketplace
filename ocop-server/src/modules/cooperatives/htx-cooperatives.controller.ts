import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { ResubmitCooperativeDto } from './dto/resubmit-cooperative.dto.js';
import type { CoopApplicationDetail } from './interfaces/cooperative-admin.interface.js';
import { GetMyCooperativeApplicationUseCase } from './use-cases/get-my-cooperative-application.use-case.js';
import { ResubmitCooperativeUseCase } from './use-cases/resubmit-cooperative.use-case.js';

/**
 * Controller dành cho `HTX` xem trạng thái hồ sơ và nộp lại hồ sơ khi bị từ chối
 * (`/api/v1/htx/application`).
 * Chủ ý KHÔNG gắn `ApprovedHtxGuard` để HTX đang `PENDING` hoặc `REJECTED` vẫn truy cập được.
 */
@Controller('htx/application')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.HTX)
export class HtxCooperativesController {
  constructor(
    private readonly getMyCooperativeApplicationUseCase: GetMyCooperativeApplicationUseCase,
    private readonly resubmitCooperativeUseCase: ResubmitCooperativeUseCase,
  ) {}

  // GET /api/v1/htx/application
  @Get()
  getMyApplication(
    @CurrentUser() user: User,
  ): Promise<CoopApplicationDetail> {
    return this.getMyCooperativeApplicationUseCase.execute(user.id);
  }

  // PUT /api/v1/htx/application/resubmit
  @Put('resubmit')
  resubmitApplication(
    @CurrentUser() user: User,
    @Body() dto: ResubmitCooperativeDto,
  ): Promise<CoopApplicationDetail> {
    return this.resubmitCooperativeUseCase.execute(user.id, dto);
  }
}

