import { Injectable } from '@nestjs/common';
import type { CartResponse } from '../interfaces/cart.interface.js';
import { CartCommandRepository } from '../repositories/cart-command.repository.js';

/**
 * Use Case: Xóa 1 sản phẩm khỏi giỏ hàng (`DELETE /api/v1/cart/items/:itemId`, API #13).
 */
@Injectable()
export class RemoveCartItemUseCase {
  constructor(private readonly cartCommandRepository: CartCommandRepository) {}

  execute(buyerId: string, itemId: string): Promise<CartResponse> {
    return this.cartCommandRepository.removeItem(buyerId, itemId);
  }
}
