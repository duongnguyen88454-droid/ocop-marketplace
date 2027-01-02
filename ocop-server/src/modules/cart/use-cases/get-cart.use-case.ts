import { Injectable } from '@nestjs/common';
import type { CartResponse } from '../interfaces/cart.interface.js';
import { CartQueryRepository } from '../repositories/cart-query.repository.js';

/**
 * Use Case: Lấy giỏ hàng hiện tại của Buyer (`GET /api/v1/cart`, API #10).
 * Gom nhóm theo HTX, tính lại đơn giá sỉ bậc thang động và gắn cảnh báo nếu món không hợp lệ.
 */
@Injectable()
export class GetCartUseCase {
  constructor(private readonly cartQueryRepository: CartQueryRepository) {}

  execute(buyerId: string): Promise<CartResponse> {
    return this.cartQueryRepository.buildCartResponseByBuyerId(buyerId);
  }
}
