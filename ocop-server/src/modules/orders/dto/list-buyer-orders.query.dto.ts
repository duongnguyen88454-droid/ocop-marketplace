import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import {
  OrderPaymentStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';

export const BUYER_ORDER_STATUS_FILTER_VALUES = Array.from(
  new Set([
    ...Object.values(OrderPaymentStatus),
    ...Object.values(SubOrderStatus),
  ]),
);

/**
 * DTO lọc và phân trang cho API #16: Danh sách đơn hàng của Buyer (`GET /api/v1/orders`).
 * Cho phép lọc theo trạng thái thanh toán (`UNPAID`, `PAID`...) hoặc trạng thái đơn con (`PENDING`, `CONFIRMED`...).
 */
export class ListBuyerOrdersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(BUYER_ORDER_STATUS_FILTER_VALUES, {
    message: 'status không nằm trong danh sách trạng thái đơn hàng hợp lệ',
  })
  status?: string;
}
