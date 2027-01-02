import { Injectable } from '@nestjs/common';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: Buyer xác nhận đã nhận hàng sớm (`POST /api/v1/sub-orders/:subOrderId/confirm-receipt`).
 * Giải ngân ngay từ `escrow_balance` sang `wallet_balance` của HTX và đóng cửa sổ khiếu nại 48h.
 */
@Injectable()
export class ConfirmSubOrderReceiptUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
    private readonly ordersQueryRepository: OrdersQueryRepository,
  ) {}

  async execute(
    buyerId: string,
    subOrderId: string,
  ): Promise<SubOrderResponse> {
    const updated =
      await this.ordersCommandRepository.confirmSubOrderReceiptWithLock(
        buyerId,
        subOrderId,
      );

    const reviewedMap =
      await this.ordersQueryRepository.findReviewedProductIdsBySubOrderIds([
        updated.id,
      ]);

    return toSubOrderResponse(updated, '', undefined, reviewedMap);
  }
}
