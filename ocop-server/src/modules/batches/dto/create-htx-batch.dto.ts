import { Type } from 'class-transformer';
import { IsDateString, IsInt, Min } from 'class-validator';

// DTO cho POST /api/v1/htx/products/:productId/batches
export class CreateHtxBatchDto {
  @IsDateString(
    {},
    { message: 'Ngày sản xuất (originDate) phải có định dạng YYYY-MM-DD hợp lệ' },
  )
  originDate: string;

  @IsDateString(
    {},
    { message: 'Hạn sử dụng (expiryDate) phải có định dạng YYYY-MM-DD hợp lệ' },
  )
  expiryDate: string;

  @Type(() => Number)
  @IsInt({ message: 'Số lượng nhập phải là số nguyên' })
  @Min(1, { message: 'Số lượng nhập phải tối thiểu là 1' })
  quantity: number;
}

