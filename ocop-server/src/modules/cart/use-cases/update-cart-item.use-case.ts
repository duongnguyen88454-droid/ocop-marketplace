import { Injectable } from '@nestjs/common';
import type { UpdateCartItemDto } from '../dto/update-cart-item.dto.js';
import type { CartResponse } from '../interfaces/cart.interface.js';
import { CartCommandRepository } from '../repositories/cart-command.repository.js';

/**
 * Use Case: Cập nhật số lượng 1 dòng trong giỏ (`PATCH /api/v1/cart/items/:itemId`, API #12).
 */
@Injectable()
export class UpdateCartItemUseCase {
  constructor(private readonly cartCommandRepository: CartCommandRepository) {}

  execute(
    buyerId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponse> {
    return this.cartCommandRepository.updateItemQuantity(
      buyerId,
      itemId,
      dto.quantity,
    );
  }
}
