import { Injectable } from '@nestjs/common';
import type { CreateOrderPaymentDto } from '../dto/create-order-payment.dto.js';
import type { CreateOrderPaymentResponse } from '../interfaces/payment.interface.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

/**
 * Use Case: Buyer tạo liên kết thanh toán VNPay trả trước cho đơn tổng (`POST /api/v1/orders/:orderId/payments`).
 */
@Injectable()
export class CreateOrderPaymentUseCase {
  constructor(
    private readonly paymentsCommandRepository: PaymentsCommandRepository,
  ) {}

  execute(
    buyerId: string,
    orderId: string,
    dto: CreateOrderPaymentDto,
    clientIp?: string,
  ): Promise<CreateOrderPaymentResponse> {
    return this.paymentsCommandRepository.createPaymentAttempt(
      buyerId,
      orderId,
      dto.method,
      clientIp,
    );
  }
}
