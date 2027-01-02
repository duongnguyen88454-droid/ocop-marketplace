import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import type { BatchStockStatus } from '../interfaces/batch.interface.js';

const BATCH_STOCK_STATUSES: BatchStockStatus[] = [
  'IN_STOCK',
  'EXPIRING_SOON',
  'OUT_OF_STOCK',
  'EXPIRED',
];

// Query DTO cho GET /api/v1/htx/products/:productId/batches
export class ListProductBatchesQueryDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @IsIn(BATCH_STOCK_STATUSES, {
    message:
      'stockStatus phải thuộc IN_STOCK, EXPIRING_SOON, OUT_OF_STOCK hoặc EXPIRED',
  })
  stockStatus?: BatchStockStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expiringInDays?: number;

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

