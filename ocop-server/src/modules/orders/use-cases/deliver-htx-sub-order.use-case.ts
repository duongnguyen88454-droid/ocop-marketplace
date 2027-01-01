import { Injectable } from '@nestjs/common';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: HTX xác nhận đã giao hàng (`POST /api/v1/htx/sub-orders/:subOrderId/deliver`, API #22).
 * Chuyển `SHIPPING -> DELIVERED`, cộng atomic `products.sold_count` và bắt đầu đếm Escrow 48 giờ.
 */
@Injectable()
export class DeliverHtxSubOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(coopId: string, subOrderId: string): Promise<SubOrderResponse> {
    const updated = await this.ordersCommandRepository.deliverSubOrderWithLock(
      coopId,
      subOrderId,
    );

    return toSubOrderResponse(updated);
  }
}
