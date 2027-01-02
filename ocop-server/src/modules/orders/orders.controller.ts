import {
  Body,
  Controller,
  Get,
  Headers,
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
import type { PaginatedResult } from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ListBuyerOrdersQueryDto } from './dto/list-buyer-orders.query.dto.js';
import type { MasterOrderResponse } from './interfaces/order.interface.js';
import { CreateOrderUseCase } from './use-cases/create-order.use-case.js';
import { GetOrderDetailUseCase } from './use-cases/get-order-detail.use-case.js';
import { ListBuyerOrdersUseCase } from './use-cases/list-buyer-orders.use-case.js';

/**
 * Controller quản lý đơn hàng phía Buyer (`/api/v1/orders`).
 * - `#15` `POST /api/v1/orders`: chỉ `BUYER` (tạo đơn + tách SubOrder + trừ kho FEFO).
 * - `#16` `GET /api/v1/orders`: chỉ `BUYER`.
 * - `#17` `GET /api/v1/orders/:orderId`: cho phép `BUYER` (chủ đơn) và `ADMIN`.
 */
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly listBuyerOrdersUseCase: ListBuyerOrdersUseCase,
    private readonly getOrderDetailUseCase: GetOrderDetailUseCase,
  ) {}

  // API #15: POST /api/v1/orders (trả 201 Created, yêu cầu Header Idempotency-Key)
  @Post()
  @Roles(Role.BUYER)
  @HttpCode(HttpStatus.CREATED)
  createOrder(
    @CurrentUser() user: User,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @Body() dto: CreateOrderDto,
  ): Promise<MasterOrderResponse> {
    return this.createOrderUseCase.execute(user.id, idempotencyKey, dto);
  }

  // API #16: GET /api/v1/orders?status=...&page=1&limit=10
  @Get()
  @Roles(Role.BUYER)
  listBuyerOrders(
    @CurrentUser() user: User,
    @Query() query: ListBuyerOrdersQueryDto,
  ): Promise<PaginatedResult<MasterOrderResponse>> {
    return this.listBuyerOrdersUseCase.execute(user.id, query);
  }

  // API #17: GET /api/v1/orders/:orderId
  @Get(':orderId')
  @Roles(Role.BUYER, Role.ADMIN)
  getOrderDetail(
    @CurrentUser() user: User,
    @Param('orderId', ParseUUIDPipe) orderId: string,
  ): Promise<MasterOrderResponse> {
    return this.getOrderDetailUseCase.execute(user, orderId);
  }
}
