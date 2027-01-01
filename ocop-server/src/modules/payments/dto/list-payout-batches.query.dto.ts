import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { PayoutBatchStatus } from '../../../common/enums/index.js';

/**
 * DTO lọc và phân trang danh sách bảng kê SOA phía HTX (`GET /api/v1/htx/payout-batches`).
 */
export class ListHtxPayoutBatchesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(PayoutBatchStatus, {
    message: 'status chỉ chấp nhận PENDING_TRANSFER, PAID hoặc CANCELLED',
  })
  status?: PayoutBatchStatus;
}

/**
 * DTO lọc và phân trang danh sách bảng kê SOA phía Admin (`GET /api/v1/admin/payout-batches`).
 */
export class ListAdminPayoutBatchesQueryDto extends ListHtxPayoutBatchesQueryDto {
  @IsOptional()
  @IsUUID('4', { message: 'coopId phải là UUID v4 hợp lệ' })
  coopId?: string;
}
