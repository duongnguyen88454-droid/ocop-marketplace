import { Injectable } from '@nestjs/common';
import type { CancelSubOrderDto } from '../dto/cancel-sub-order.dto.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: Buyer tự hủy đơn con đang chờ HTX xác nhận (`POST /api/v1/sub-orders/:subOrderId/cancel`).
 * Hoàn trả tồn kho FEFO đúng từng lô đã trừ, và tạo phiếu hoàn tiền (`BUYER_CANCELLED_BEFORE_CONFIRM`) nếu đơn đã thu tiền.
 */
@Injectable()
export class CancelSubOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
    private readonly ordersQueryRepository: OrdersQueryRepository,
  ) {}

  async execute(
    buyerId: string,
    subOrderId: string,
    dto: CancelSubOrderDto = {},
  ): Promise<SubOrderResponse> {
    const updated =
      await this.ordersCommandRepository.cancelBuyerSubOrderWithLock(
        buyerId,
        subOrderId,
        dto.reason,
      );

    const reviewedMap =
      await this.ordersQueryRepository.findReviewedProductIdsBySubOrderIds([
        updated.id,
      ]);

    return toSubOrderResponse(updated, '', undefined, reviewedMap);
  }
}
