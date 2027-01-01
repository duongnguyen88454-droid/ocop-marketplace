import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { User } from '../../users/entities/user.entity.js';
import { CreateOrderPaymentDto } from '../dto/create-order-payment.dto.js';
import type {
  CreateOrderPaymentResponse,
  OrderPaymentStatusResponse,
} from '../interfaces/payment.interface.js';
import { CreateOrderPaymentUseCase } from '../use-cases/create-order-payment.use-case.js';
import { GetOrderPaymentStatusUseCase } from '../use-cases/get-order-payment-status.use-case.js';

/**
 * Controller thanh toán Pay-First cho Buyer (`/api/v1/orders/:orderId/payments`).
 * Bảo vệ bởi `JwtAuthGuard` -> `RolesGuard(Role.BUYER)`.
 */
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class PaymentsController {
  constructor(
    private readonly createOrderPaymentUseCase: CreateOrderPaymentUseCase,
    private readonly getOrderPaymentStatusUseCase: GetOrderPaymentStatusUseCase,
  ) {}

  // POST /api/v1/orders/:orderId/payments (201 Created — tạo link VNPay hoặc VietQR động)
  @Post(':orderId/payments')
  @HttpCode(HttpStatus.CREATED)
  createOrderPayment(
    @CurrentUser() user: User,
    @Param('orderId', ParseUUIDPipe) orderId: string,
    @Body() dto: CreateOrderPaymentDto,
    @Req() req: Request,
  ): Promise<CreateOrderPaymentResponse> {
    return this.createOrderPaymentUseCase.execute(
      user.id,
      orderId,
      dto,
      req.ip,
    );
  }

  // GET /api/v1/orders/:orderId/payments/status (FE polling trạng thái thanh toán)
  @Get(':orderId/payments/status')
  getOrderPaymentStatus(
    @CurrentUser() user: User,
    @Param('orderId', ParseUUIDPipe) orderId: string,
  ): Promise<OrderPaymentStatusResponse> {
    return this.getOrderPaymentStatusUseCase.execute(user.id, orderId);
  }
}
