import { Type } from 'class-transformer';
import { IsInt, IsUUID, Min } from 'class-validator';

/**
 * DTO đầu vào cho API #11: Thêm sản phẩm vào giỏ (`POST /api/v1/cart/items`).
 */
export class AddCartItemDto {
  @IsUUID('4', { message: 'productId phải là UUID hợp lệ' })
  productId: string;

  @Type(() => Number)
  @IsInt({ message: 'quantity phải là số nguyên' })
  @Min(1, { message: 'quantity tối thiểu là 1' })
  quantity: number;
}
