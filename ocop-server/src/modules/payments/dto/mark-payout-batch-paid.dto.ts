import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO Admin xác nhận đã chuyển khoản lệnh Payout tuần cho HTX (`POST /api/v1/admin/payout-batches/:batchId/mark-paid`).
 */
export class MarkPayoutBatchPaidDto {
  @IsString({ message: 'bankRef phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'bankRef (mã ủy nhiệm chi / giao dịch ngân hàng) không được để trống' })
  @MaxLength(120, { message: 'bankRef tối đa 120 ký tự' })
  bankRef: string;

  @IsOptional()
  @IsString({ message: 'note phải là chuỗi ký tự' })
  @MaxLength(1000, { message: 'note tối đa 1000 ký tự' })
  note?: string;
}
