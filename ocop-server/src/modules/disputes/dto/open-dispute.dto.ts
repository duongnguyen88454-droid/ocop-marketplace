import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO tạo khiếu nại trực tuyến ODR của Buyer trên 1 đơn con (`POST /api/v1/sub-orders/:subOrderId/disputes`).
 */
export class OpenDisputeDto {
  @IsString({ message: 'reason phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'reason không được để trống' })
  @MaxLength(2000, { message: 'reason tối đa 2000 ký tự' })
  reason: string;

  @IsString({ message: 'evidenceUrl phải là chuỗi URL hoặc ảnh Base64' })
  @IsNotEmpty({ message: 'evidenceUrl không được để trống' })
  @MaxLength(100000, { message: 'evidenceUrl vượt quá giới hạn cho phép' })
  evidenceUrl: string;

  @IsOptional()
  @IsString({ message: 'batchCode phải là chuỗi ký tự' })
  @MaxLength(64, { message: 'batchCode tối đa 64 ký tự' })
  batchCode?: string;
}
