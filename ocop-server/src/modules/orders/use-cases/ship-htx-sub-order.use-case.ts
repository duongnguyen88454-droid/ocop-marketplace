import { Injectable } from '@nestjs/common';
import type { ShipSubOrderDto } from '../dto/ship-sub-order.dto.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: HTX bàn giao vận chuyển (`POST /api/v1/htx/sub-orders/:subOrderId/ship`, API #21).
 */
@Injectable()
export class ShipHtxSubOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(
    coopId: string,
    subOrderId: string,
    dto: ShipSubOrderDto,
  ): Promise<SubOrderResponse> {
    const updated = await this.ordersCommandRepository.shipSubOrderWithLock(
      coopId,
      subOrderId,
      dto.trackingCode,
    );

    return toSubOrderResponse(updated);
  }
}
