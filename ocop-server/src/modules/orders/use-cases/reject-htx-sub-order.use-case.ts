import { Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: HTX từ chối đơn con và hoàn trả tồn kho về đúng từng lô đã trừ (`POST /api/v1/htx/sub-orders/:subOrderId/reject`, API #20).
 */
@Injectable()
export class RejectHtxSubOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(
    coopId: string,
    subOrderId: string,
    dto: RejectReasonDto,
  ): Promise<SubOrderResponse> {
    const updated = await this.ordersCommandRepository.rejectSubOrderWithLock(
      coopId,
      subOrderId,
      dto.reason,
    );

    return toSubOrderResponse(updated);
  }
}
