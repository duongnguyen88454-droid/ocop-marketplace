import { BadRequestException, Injectable } from '@nestjs/common';
import { isUUID } from 'class-validator';
import type { CreateOrderDto } from '../dto/create-order.dto.js';
import type { MasterOrderResponse } from '../interfaces/order.interface.js';
import { toMasterOrderResponse } from '../mappers/order.mapper.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';

/**
 * Use Case: Chốt đơn hàng từ báo giá tạm và trừ kho theo FEFO (`POST /api/v1/orders`, API #15).
 * Kiểm tra bắt buộc header `Idempotency-Key` hợp lệ (UUID v4) trước khi chạy transaction chốt đơn.
 */
@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly ordersCommandRepository: OrdersCommandRepository,
  ) {}

  async execute(
    buyerId: string,
    rawIdempotencyKey: string | undefined,
    dto: CreateOrderDto,
  ): Promise<MasterOrderResponse> {
    const idempotencyKey = rawIdempotencyKey?.trim();
    if (!idempotencyKey || !isUUID(idempotencyKey, '4')) {
      throw new BadRequestException({
        code: 'INVALID_IDEMPOTENCY_KEY',
        message: 'Header Idempotency-Key bắt buộc và phải là UUID v4 hợp lệ',
      });
    }

    const order = await this.ordersCommandRepository.createOrderFromQuote(
      buyerId,
      idempotencyKey,
      dto,
    );

    return toMasterOrderResponse(order);
  }
}
