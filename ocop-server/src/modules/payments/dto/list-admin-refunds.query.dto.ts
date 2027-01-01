import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { RefundReasonType, RefundStatus } from '../../../common/enums/index.js';

/**
 * DTO lọc và phân trang danh sách hàng đợi hoàn tiền cho Admin (`GET /api/v1/admin/refunds`).
 */
export class ListAdminRefundsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(RefundStatus, {
    message: 'status chỉ chấp nhận PENDING, PROCESSING, COMPLETED hoặc REJECTED',
  })
  status?: RefundStatus;

  @IsOptional()
  @IsEnum(RefundReasonType, {
    message: 'reasonType không hợp lệ',
  })
  reasonType?: RefundReasonType;

  @IsOptional()
  @IsUUID('4', { message: 'orderId phải là UUID v4 hợp lệ' })
  orderId?: string;
}
