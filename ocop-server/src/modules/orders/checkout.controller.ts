import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CheckoutPreviewDto } from './dto/checkout-preview.dto.js';
import type { CheckoutPreviewResponse } from './interfaces/order.interface.js';
import { PreviewCheckoutUseCase } from './use-cases/preview-checkout.use-case.js';

/**
 * Controller xem trước đơn hàng & tính phí vận chuyển (`/api/v1/checkout`).
 * Chỉ dành riêng cho `BUYER`.
 */
@Controller('checkout')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class CheckoutController {
  constructor(
    private readonly previewCheckoutUseCase: PreviewCheckoutUseCase,
  ) {}

  // API #14: POST /api/v1/checkout/preview (trả 200 OK kèm quoteId hiệu lực 10 phút)
  @Post('preview')
  @HttpCode(HttpStatus.OK)
  previewCheckout(
    @CurrentUser() user: User,
    @Body() dto: CheckoutPreviewDto,
  ): Promise<CheckoutPreviewResponse> {
    return this.previewCheckoutUseCase.execute(user.id, dto);
  }
}
