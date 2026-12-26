import { IsInt, Min } from 'class-validator';

// Body DTO cho PATCH /api/v1/htx/batches/:batchId (chỉ cho phép điều chỉnh remainingQty >= 0)
export class UpdateHtxBatchDto {
  @IsInt({ message: 'remainingQty phải là số nguyên' })
  @Min(0, { message: 'remainingQty phải lớn hơn hoặc bằng 0' })
  remainingQty: number;
}

