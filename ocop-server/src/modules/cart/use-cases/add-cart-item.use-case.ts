import { Injectable } from '@nestjs/common';
import type { AddCartItemDto } from '../dto/add-cart-item.dto.js';
import type { CartResponse } from '../interfaces/cart.interface.js';
import { CartCommandRepository } from '../repositories/cart-command.repository.js';

/**
 * Use Case: Thêm sản phẩm vào giỏ hoặc cộng dồn số lượng (`POST /api/v1/cart/items`, API #11).
 */
@Injectable()
export class AddCartItemUseCase {
  constructor(private readonly cartCommandRepository: CartCommandRepository) {}

  execute(buyerId: string, dto: AddCartItemDto): Promise<CartResponse> {
    return this.cartCommandRepository.addItem(
      buyerId,
      dto.productId,
      dto.quantity,
    );
  }
}
