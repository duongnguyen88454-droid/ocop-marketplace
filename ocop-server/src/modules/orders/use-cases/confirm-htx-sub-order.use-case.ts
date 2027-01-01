import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import { Injectable } from '@nestjs/common';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: HTX xác nhận nhận đơn hàng con (`POST /api/v1/htx/sub-orders/:subOrderId/confirm`, API #19).
 * Chỉ chuyển `PENDING -> CONFIRMED` (tồn kho đã được trừ và gán mã lô FEFO lúc Buyer đặt đơn).
 */
@Injectable()
export class ConfirmHtxSubOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
    private readonly simulation: DeliverySimulationService,
  ) {}

  async execute(coopId: string, subOrderId: string): Promise<SubOrderResponse> {
    const updated = await this.ordersCommandRepository.confirmSubOrderWithLock(
      coopId,
      subOrderId,
    );

    this.simulation.schedule(updated);
    return toSubOrderResponse(updated, '', this.simulation.deliveryTimes);
  }
}
