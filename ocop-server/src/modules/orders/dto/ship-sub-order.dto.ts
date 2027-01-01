import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO đầu vào cho API #21: HTX bàn giao vận chuyển (`POST /api/v1/htx/sub-orders/:subOrderId/ship`).
 */
export class ShipSubOrderDto {
  @IsOptional()
  @IsString({ message: 'trackingCode phải là chuỗi ký tự' })
  @MaxLength(100, { message: 'trackingCode tối đa 100 ký tự' })
  trackingCode?: string;
}
