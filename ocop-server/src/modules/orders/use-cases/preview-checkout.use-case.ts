import { Injectable } from '@nestjs/common';
import type { CheckoutPreviewDto } from '../dto/checkout-preview.dto.js';
import type { CheckoutPreviewResponse } from '../interfaces/order.interface.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: Xem trước báo giá & phí vận chuyển trước khi đặt (`POST /api/v1/checkout/preview`, API #14).
 */
@Injectable()
export class PreviewCheckoutUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  execute(
    buyerId: string,
    dto: CheckoutPreviewDto,
  ): Promise<CheckoutPreviewResponse> {
    return this.ordersCommandRepository.createCheckoutPreviewQuote(buyerId, dto);
  }
}
