import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { MasterOrderResponse } from '../interfaces/order.interface.js';
import { toMasterOrderResponse } from '../mappers/order.mapper.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 đơn tổng kèm toàn bộ đơn con (`GET /api/v1/orders/:orderId`, API #17).
 * - Cho phép `BUYER` (phải đúng chủ đơn, ngược lại ném 403) và `ADMIN` (xem mọi đơn).
 * - Nếu không tìm thấy `orderId` thì ném 404.
 */
@Injectable()
export class GetOrderDetailUseCase {
  constructor(
    private readonly ordersQueryRepository: OrdersQueryRepository,
    private readonly simulation: DeliverySimulationService,
  ) {}

  async execute(user: User, orderId: string): Promise<MasterOrderResponse> {
    const order = await this.ordersQueryRepository.findOrderDetailById(orderId);
    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Không tìm thấy đơn hàng',
      });
    }

    if (user.role === Role.BUYER && order.buyerId !== user.id) {
      throw new ForbiddenException({
        code: 'ORDER_FORBIDDEN',
        message: 'Bạn không có quyền xem đơn hàng của người mua khác',
      });
    }

    const subOrderIds = (order.subOrders ?? []).map((sub) => sub.id);
    const [reviewedMap, disputeMap] = await Promise.all([
      this.ordersQueryRepository.findReviewedProductIdsBySubOrderIds(
        subOrderIds,
      ),
      this.ordersQueryRepository.findDisputeStatusBySubOrderIds(subOrderIds),
    ]);

    return toMasterOrderResponse(
      order,
      this.simulation.deliveryTimes,
      reviewedMap,
      disputeMap,
    );
  }
}
