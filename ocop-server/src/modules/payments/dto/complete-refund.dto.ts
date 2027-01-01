import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO Admin xác nhận đã chuyển khoản hoàn tiền thủ công cho Buyer (`POST /api/v1/admin/refunds/:refundId/complete`).
 */
export class CompleteRefundDto {
  @IsString({ message: 'refundRef phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'refundRef (mã giao dịch hoàn tiền) không được để trống' })
  @MaxLength(120, { message: 'refundRef tối đa 120 ký tự' })
  refundRef: string;

  @IsOptional()
  @IsString({ message: 'adminNote phải là chuỗi ký tự' })
  @MaxLength(2000, { message: 'adminNote tối đa 2000 ký tự' })
  adminNote?: string;
}
