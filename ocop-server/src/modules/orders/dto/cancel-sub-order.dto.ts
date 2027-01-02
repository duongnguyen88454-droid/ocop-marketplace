import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO đầu vào khi Buyer tự hủy đơn con đang ở trạng thái `PENDING` (`POST /api/v1/sub-orders/:subOrderId/cancel`).
 */
export class CancelSubOrderDto {
  @IsOptional()
  @IsString({ message: 'Lý do hủy đơn phải là chuỗi ký tự' })
  @MaxLength(1000, { message: 'Lý do hủy đơn tối đa 1000 ký tự' })
  reason?: string;
}
