import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/**
 * DTO dùng chung cho các API từ chối hồ sơ (HTX hoặc Chứng nhận OCOP).
 * Bắt buộc Admin phải nhập lý do từ chối (`reason`), không được để chuỗi rỗng.
 */
export class RejectReasonDto {
  @IsString({ message: 'Lý do từ chối phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Vui lòng nhập lý do từ chối' })
  @MaxLength(1000, { message: 'Lý do từ chối tối đa 1000 ký tự' })
  reason: string;
}
