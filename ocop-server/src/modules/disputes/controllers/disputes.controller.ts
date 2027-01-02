import {
  Header,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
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
import { ListDisputesQueryDto } from '../dto/list-disputes.query.dto.js';
import type { DisputeDetailResponse, DisputeResponse } from '../interfaces/dispute.interface.js';
import { GetDisputeDetailUseCase } from '../use-cases/get-dispute-detail.use-case.js';
import { ListDisputesUseCase } from '../use-cases/list-disputes.use-case.js';

/**
 * Controller tra cứu danh sách & chi tiết khiếu nại ODR (`/api/v1/disputes`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.BUYER, Role.HTX, Role.ADMIN)` với lọc phạm vi theo vai trò.
 */
@Controller('disputes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER, Role.HTX, Role.ADMIN)
export class DisputesController {
  constructor(
    private readonly listDisputesUseCase: ListDisputesUseCase,
    private readonly getDisputeDetailUseCase: GetDisputeDetailUseCase,
  ) {}

  // GET /api/v1/disputes?status=OPEN&page=1&limit=10 (Liệt kê khiếu nại ODR theo vai trò)
  @Get()
  @Header('Cache-Control', 'private, no-store')
  listDisputes(
    @CurrentUser() user: User,
    @Query() query: ListDisputesQueryDto,
  ): Promise<PaginatedResult<DisputeResponse>> {
    return this.listDisputesUseCase.execute(user, query);
  }

  // GET /api/v1/disputes/:disputeId (Xem chi tiết 1 khiếu nại ODR)
  @Get(':disputeId')
  @Header('Cache-Control', 'private, no-store')
  getDisputeDetail(
    @CurrentUser() user: User,
    @Param('disputeId', ParseUUIDPipe) disputeId: string,
  ): Promise<DisputeDetailResponse> {
    return this.getDisputeDetailUseCase.execute(user, disputeId);
  }
}
