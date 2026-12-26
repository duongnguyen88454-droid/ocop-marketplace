import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

/**
 * DTO đầu vào cho API #12: Cập nhật số lượng sản phẩm trong giỏ (`PATCH /api/v1/cart/items/:itemId`).
 */
export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt({ message: 'quantity phải là số nguyên' })
  @Min(1, { message: 'quantity tối thiểu là 1' })
  quantity: number;
}
