import { ForbiddenException, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { ListHtxSubOrdersQueryDto } from '../dto/list-htx-sub-orders.query.dto.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: HTX xem danh sách đơn hàng con thuộc hợp tác xã mình (`GET /api/v1/htx/sub-orders`, API #18).
 * Gắn sẵn từng dòng sản phẩm và mã lô FEFO (`batchCode`) để HTX kiểm tra kho trước khi xác nhận đơn.
 */
@Injectable()
export class ListHtxSubOrdersUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly ordersQueryRepository: OrdersQueryRepository,
  ) {}

  async execute(
    userId: string,
    query: ListHtxSubOrdersQueryDto,
  ): Promise<PaginatedResult<SubOrderResponse>> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } = await this.ordersQueryRepository.findHtxSubOrders({
      coopId: cooperative.id,
      keyword: query.keyword,
      status: query.status,
      page,
      limit,
    });

    return {
      items: items.map((subOrder) => toSubOrderResponse(subOrder)),
      page,
      total,
    };
  }
}
