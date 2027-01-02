import { IsInt, Max, Min } from 'class-validator';

// Body DTO cho PATCH /api/v1/htx/batches/:batchId (chỉ cho phép điều chỉnh remainingQty >= 0)
export class UpdateHtxBatchDto {
  @IsInt({ message: 'remainingQty phải là số nguyên' })
  @Min(0, { message: 'remainingQty phải lớn hơn hoặc bằng 0' })
  @Max(2_147_483_647, { message: 'Số lượng vượt giới hạn lưu trữ của lô' })
  remainingQty: number;
}

