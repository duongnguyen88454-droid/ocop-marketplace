import { BadRequestException } from '@nestjs/common';
import { IsInt, IsNumber, IsPositive, Min } from 'class-validator';
import type { WholesaleTierItem } from '../interfaces/htx-product.interface.js';

/**
 * DTO kiểm tra 1 bậc giá bán sỉ (`WholesaleTier`).
 * Dùng chung cho `POST /htx/products` và `PUT /htx/products/:productId/tiers`.
 */
export class WholesaleTierInputDto {
  @IsInt({ message: 'minQuantity phải là số nguyên' })
  @Min(1, { message: 'minQuantity tối thiểu là 1' })
  minQuantity: number;

  @IsNumber({}, { message: 'unitPrice phải là số' })
  @IsPositive({ message: 'unitPrice phải lớn hơn 0' })
  unitPrice: number;
}

/**
 * Kiểm tra quy tắc nghiệp vụ của bảng giá bán sỉ bậc thang và sắp xếp tăng dần theo `minQuantity`:
 * 1. Bắt buộc tối thiểu 1 bậc giá.
 * 2. Không được trùng mốc `minQuantity`.
 * 3. Số lượng mua tăng thì đơn giá không được tăng (`unitPrice[i] <= unitPrice[i - 1]`).
 */
export function validateAndSortWholesaleTiers(
  tiers: WholesaleTierItem[],
): WholesaleTierItem[] {
  if (!tiers || tiers.length === 0) {
    throw new BadRequestException({
      code: 'EMPTY_WHOLESALE_TIERS',
      message: 'Sản phẩm phải có ít nhất 1 bậc giá bán sỉ',
    });
  }

  const sorted = [...tiers].sort((a, b) => a.minQuantity - b.minQuantity);

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];

    if (curr.minQuantity === prev.minQuantity) {
      throw new BadRequestException({
        code: 'DUPLICATE_TIER_MIN_QUANTITY',
        message: `Mốc số lượng tối thiểu đang bị trùng lặp`,
      });
    }

    if (curr.unitPrice > prev.unitPrice) {
      throw new BadRequestException({
        code: 'INVALID_TIER_PRICE_ORDER',
        message:
          'Số lượng mua tăng thì đơn giá bán sỉ không được tăng so với mốc trước',
      });
    }
  }

  return sorted;
}

