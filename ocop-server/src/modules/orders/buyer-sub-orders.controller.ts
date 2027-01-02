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
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CancelSubOrderDto } from './dto/cancel-sub-order.dto.js';
import type { SubOrderResponse } from './interfaces/order.interface.js';
import { CancelSubOrderUseCase } from './use-cases/cancel-sub-order.use-case.js';
import { ConfirmSubOrderReceiptUseCase } from './use-cases/confirm-sub-order-receipt.use-case.js';

/**
 * Controller xử lý thao tác phía Buyer trên từng đơn con (`/api/v1/sub-orders`).
 * Bảo vệ bởi `JwtAuthGuard` -> `RolesGuard(BUYER)`.
 */
@Controller('sub-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class BuyerSubOrdersController {
  constructor(
    private readonly confirmSubOrderReceiptUseCase: ConfirmSubOrderReceiptUseCase,
    private readonly cancelSubOrderUseCase: CancelSubOrderUseCase,
  ) {}

  // POST /api/v1/sub-orders/:subOrderId/confirm-receipt (Buyer kiểm OK -> giải ngân ngay + đóng cửa sổ ODR)
  @Post(':subOrderId/confirm-receipt')
  @HttpCode(HttpStatus.OK)
  confirmReceipt(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
  ): Promise<SubOrderResponse> {
    return this.confirmSubOrderReceiptUseCase.execute(user.id, subOrderId);
  }

  // POST /api/v1/sub-orders/:subOrderId/cancel (Buyer hủy đơn con PENDING trước khi HTX xác nhận -> hoàn kho FEFO & tạo phiếu hoàn tiền nếu đã PAID)
  @Post(':subOrderId/cancel')
  @HttpCode(HttpStatus.OK)
  cancelSubOrder(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
    @Body() dto: CancelSubOrderDto,
  ): Promise<SubOrderResponse> {
    return this.cancelSubOrderUseCase.execute(user.id, subOrderId, dto);
  }
}
