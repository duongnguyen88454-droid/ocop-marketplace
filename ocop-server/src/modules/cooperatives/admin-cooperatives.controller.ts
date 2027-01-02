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
import { Roles } from '../../common/decorators/roles.decorator.js';
import {
  type PaginatedResult,
  RejectReasonDto,
} from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { ListCooperativesQueryDto } from './dto/list-cooperatives.query.dto.js';
import type {
  ApproveCooperativeResponse,
  CoopApplicationDetail,
  CoopApplicationSummary,
  RejectCooperativeResponse,
} from './interfaces/cooperative-admin.interface.js';
import { ApproveCooperativeUseCase } from './use-cases/approve-cooperative.use-case.js';
import { GetCooperativeDetailUseCase } from './use-cases/get-cooperative-detail.use-case.js';
import { ListCooperativesUseCase } from './use-cases/list-cooperatives.use-case.js';
import { RejectCooperativeUseCase } from './use-cases/reject-cooperative.use-case.js';

/**
 * Controller quản trị hồ sơ HTX dành riêng cho `ADMIN` (`/api/v1/admin/cooperatives`).
 * Toàn bộ 4 route bên dưới đều đi qua:
 * `JwtAuthGuard` (xác thực token) -> `RolesGuard` (chỉ cho Role.ADMIN) -> `ParseUUIDPipe`/`ValidationPipe` -> Use Case.
 */
@Controller('admin/cooperatives')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminCooperativesController {
  constructor(
    private readonly listCooperativesUseCase: ListCooperativesUseCase,
    private readonly getCooperativeDetailUseCase: GetCooperativeDetailUseCase,
    private readonly approveCooperativeUseCase: ApproveCooperativeUseCase,
    private readonly rejectCooperativeUseCase: RejectCooperativeUseCase,
  ) {}

  // GET /api/v1/admin/cooperatives?status=PENDING&page=1&limit=10
  @Get()
  listCooperatives(
    @Query() query: ListCooperativesQueryDto,
  ): Promise<PaginatedResult<CoopApplicationSummary>> {
    return this.listCooperativesUseCase.execute(query);
  }

  // GET /api/v1/admin/cooperatives/:coopId
  @Get(':coopId')
  getCooperativeDetail(
    @Param('coopId', ParseUUIDPipe) coopId: string,
  ): Promise<CoopApplicationDetail> {
    return this.getCooperativeDetailUseCase.execute(coopId);
  }

  // POST /api/v1/admin/cooperatives/:coopId/approve
  // Gắn @HttpCode(HttpStatus.OK) vì mặc định @Post của NestJS trả 201, nhưng OpenAPI quy định 200 OK
  @Post(':coopId/approve')
  @HttpCode(HttpStatus.OK)
  approveCooperative(
    @Param('coopId', ParseUUIDPipe) coopId: string,
  ): Promise<ApproveCooperativeResponse> {
    return this.approveCooperativeUseCase.execute(coopId);
  }

  // POST /api/v1/admin/cooperatives/:coopId/reject  (Body: { "reason": "..." })
  @Post(':coopId/reject')
  @HttpCode(HttpStatus.OK)
  rejectCooperative(
    @Param('coopId', ParseUUIDPipe) coopId: string,
    @Body() dto: RejectReasonDto,
  ): Promise<RejectCooperativeResponse> {
    return this.rejectCooperativeUseCase.execute(coopId, dto);
  }
}
