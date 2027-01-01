import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO Buyer gửi đánh giá sản phẩm sau khi nhận hàng (`POST /api/v1/sub-orders/:subOrderId/reviews`).
 */
export class CreateReviewDto {
  @IsUUID('4', { message: 'productId phải là UUID v4 hợp lệ' })
  productId: string;

  @Type(() => Number)
  @IsInt({ message: 'rating phải là số nguyên từ 1 đến 5' })
  @Min(1, { message: 'rating tối thiểu là 1 sao' })
  @Max(5, { message: 'rating tối đa là 5 sao' })
  rating: number;

  @IsOptional()
  @IsString({ message: 'comment phải là chuỗi ký tự' })
  @MaxLength(2000, { message: 'comment tối đa 2000 ký tự' })
  comment?: string;
}
