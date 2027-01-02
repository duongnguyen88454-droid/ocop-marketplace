import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type { InventoryStatus } from '../interfaces/batch.interface.js';

const INVENTORY_STATUSES: InventoryStatus[] = [
  'IN_STOCK',
  'LOW_STOCK',
  'OUT_OF_STOCK',
];

// Query DTO cho GET /api/v1/htx/batches (tổng quan tồn kho gom theo từng sản phẩm)
export class ListHtxBatchesQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  @IsOptional()
  @IsIn(INVENTORY_STATUSES, {
    message: 'inventoryStatus phải thuộc IN_STOCK, LOW_STOCK hoặc OUT_OF_STOCK',
  })
  inventoryStatus?: InventoryStatus;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean({ message: 'hasExpiringSoon chỉ chấp nhận true hoặc false' })
  hasExpiringSoon?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expiringInDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  lowStockThreshold?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

