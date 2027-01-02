import { Injectable } from '@nestjs/common';
import type { OrderPaymentStatusResponse } from '../interfaces/payment.interface.js';
import { PaymentsQueryRepository } from '../repositories/payments-query.repository.js';

/**
 * Use Case: Buyer polling trạng thái thanh toán của đơn tổng (`GET /api/v1/orders/:orderId/payments/status`).
 */
@Injectable()
export class GetOrderPaymentStatusUseCase {
  constructor(
    private readonly paymentsQueryRepository: PaymentsQueryRepository,
  ) {}

  execute(
    buyerId: string,
    orderId: string,
  ): Promise<OrderPaymentStatusResponse> {
    return this.paymentsQueryRepository.getOrderPaymentStatus(buyerId, orderId);
  }
}
