import { ForbiddenException, Injectable } from '@nestjs/common';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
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
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(userId: string, subOrderId: string): Promise<SubOrderResponse> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const updated = await this.ordersCommandRepository.confirmSubOrderWithLock(
      cooperative.id,
      subOrderId,
    );

    return toSubOrderResponse(updated);
  }
}
