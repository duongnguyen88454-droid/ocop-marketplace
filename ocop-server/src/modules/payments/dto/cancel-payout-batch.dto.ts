import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/**
 * DTO Admin hủy lệnh Payout tuần & hoàn lại tiền vào ví khả dụng HTX (`PAYOUT_REVERSAL`).
 */
export class CancelPayoutBatchDto {
  @IsString({ message: 'note phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Lý do hủy lệnh chi trả (note) không được để trống' })
  @MaxLength(1000, { message: 'note tối đa 1000 ký tự' })
  note: string;
}
