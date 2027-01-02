import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListBuyerOrdersQueryDto } from '../dto/list-buyer-orders.query.dto.js';
import type { MasterOrderResponse } from '../interfaces/order.interface.js';
import { toMasterOrderResponse } from '../mappers/order.mapper.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: Xem lịch sử đơn hàng của Buyer (`GET /api/v1/orders`, API #16).
 */
@Injectable()
export class ListBuyerOrdersUseCase {
  constructor(
    private readonly ordersQueryRepository: OrdersQueryRepository,
    private readonly simulation: DeliverySimulationService,
  ) {}

  async execute(
    buyerId: string,
    query: ListBuyerOrdersQueryDto,
  ): Promise<PaginatedResult<MasterOrderResponse>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } = await this.ordersQueryRepository.findBuyerOrders({
      buyerId,
      status: query.status,
      page,
      limit,
    });

    const subOrderIds = items.flatMap((order) =>
      (order.subOrders ?? []).map((sub) => sub.id),
    );
    const [reviewedMap, disputeMap] = await Promise.all([
      this.ordersQueryRepository.findReviewedProductIdsBySubOrderIds(
        subOrderIds,
      ),
      this.ordersQueryRepository.findDisputeStatusBySubOrderIds(subOrderIds),
    ]);

    return {
      items: items.map((order) =>
        toMasterOrderResponse(
          order,
          this.simulation.deliveryTimes,
          reviewedMap,
          disputeMap,
        ),
      ),
      page,
      total,
    };
  }
}
