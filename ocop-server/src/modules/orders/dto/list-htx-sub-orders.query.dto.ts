import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { SubOrderStatus } from '../../../common/enums/index.js';

/**
 * DTO lọc, tìm kiếm và phân trang cho API #18: Danh sách đơn con của HTX (`GET /api/v1/htx/sub-orders`).
 */
export class ListHtxSubOrdersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  @IsOptional()
  @IsEnum(SubOrderStatus, {
    message:
      'status chỉ chấp nhận PENDING, CONFIRMED, SHIPPING, DELIVERED, CANCELLED hoặc RETURNED',
  })
  status?: SubOrderStatus;
}
