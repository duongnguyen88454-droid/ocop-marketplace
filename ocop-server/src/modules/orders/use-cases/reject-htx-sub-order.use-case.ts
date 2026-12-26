import { ForbiddenException, Injectable } from '@nestjs/common';
import type { RejectReasonDto } from '../../../common/dto/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: HTX từ chối đơn con và hoàn trả tồn kho về đúng từng lô đã trừ (`POST /api/v1/htx/sub-orders/:subOrderId/reject`, API #20).
 */
@Injectable()
export class RejectHtxSubOrderUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(
    userId: string,
    subOrderId: string,
    dto: RejectReasonDto,
  ): Promise<SubOrderResponse> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const updated = await this.ordersCommandRepository.rejectSubOrderWithLock(
      cooperative.id,
      subOrderId,
      dto.reason,
    );

    return toSubOrderResponse(updated);
  }
}
