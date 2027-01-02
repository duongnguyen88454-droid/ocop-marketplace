import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListHtxSubOrdersQueryDto } from '../dto/list-htx-sub-orders.query.dto.js';
import type { SubOrderResponse } from '../interfaces/order.interface.js';
import { toSubOrderResponse } from '../mappers/order.mapper.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: HTX xem danh sách đơn hàng con thuộc hợp tác xã mình (`GET /api/v1/htx/sub-orders`, API #18).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class ListHtxSubOrdersUseCase {
  constructor(
    private readonly ordersQueryRepository: OrdersQueryRepository,
    private readonly simulation: DeliverySimulationService,
  ) {}

  async execute(
    coopId: string,
    query: ListHtxSubOrdersQueryDto,
  ): Promise<PaginatedResult<SubOrderResponse>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } = await this.ordersQueryRepository.findHtxSubOrders({
      coopId,
      keyword: query.keyword,
      status: query.status,
      page,
      limit,
    });

    return {
      items: items.map((subOrder) =>
        toSubOrderResponse(subOrder, '', this.simulation.deliveryTimes),
      ),
      page,
      total,
    };
  }
}
