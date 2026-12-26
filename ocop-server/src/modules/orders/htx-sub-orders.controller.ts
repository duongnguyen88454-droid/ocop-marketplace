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
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import {
  type PaginatedResult,
  RejectReasonDto,
} from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { ApprovedHtxGuard } from '../../common/guards/approved-htx.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { ListHtxSubOrdersQueryDto } from './dto/list-htx-sub-orders.query.dto.js';
import type { SubOrderResponse } from './interfaces/order.interface.js';
import { ConfirmHtxSubOrderUseCase } from './use-cases/confirm-htx-sub-order.use-case.js';
import { ListHtxSubOrdersUseCase } from './use-cases/list-htx-sub-orders.use-case.js';
import { RejectHtxSubOrderUseCase } from './use-cases/reject-htx-sub-order.use-case.js';

/**
 * Controller xử lý đơn hàng con dành cho `HTX` đã được phê duyệt (`/api/v1/htx/sub-orders`).
 * Bảo vệ bởi `JwtAuthGuard` -> `RolesGuard(HTX)` -> `ApprovedHtxGuard`.
 */
@Controller('htx/sub-orders')
@UseGuards(JwtAuthGuard, RolesGuard, ApprovedHtxGuard)
@Roles(Role.HTX)
export class HtxSubOrdersController {
  constructor(
    private readonly listHtxSubOrdersUseCase: ListHtxSubOrdersUseCase,
    private readonly confirmHtxSubOrderUseCase: ConfirmHtxSubOrderUseCase,
    private readonly rejectHtxSubOrderUseCase: RejectHtxSubOrderUseCase,
  ) {}

  // API #18: GET /api/v1/htx/sub-orders?keyword=...&status=...&page=1&limit=10
  @Get()
  listHtxSubOrders(
    @CurrentUser() user: User,
    @Query() query: ListHtxSubOrdersQueryDto,
  ): Promise<PaginatedResult<SubOrderResponse>> {
    return this.listHtxSubOrdersUseCase.execute(user.id, query);
  }

  // API #19: POST /api/v1/htx/sub-orders/:subOrderId/confirm (trả 200 OK theo OpenAPI)
  @Post(':subOrderId/confirm')
  @HttpCode(HttpStatus.OK)
  confirmSubOrder(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
  ): Promise<SubOrderResponse> {
    return this.confirmHtxSubOrderUseCase.execute(user.id, subOrderId);
  }

  // API #20: POST /api/v1/htx/sub-orders/:subOrderId/reject (trả 200 OK, hoàn kho từng lô FEFO)
  @Post(':subOrderId/reject')
  @HttpCode(HttpStatus.OK)
  rejectSubOrder(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
    @Body() dto: RejectReasonDto,
  ): Promise<SubOrderResponse> {
    return this.rejectHtxSubOrderUseCase.execute(user.id, subOrderId, dto);
  }
}
