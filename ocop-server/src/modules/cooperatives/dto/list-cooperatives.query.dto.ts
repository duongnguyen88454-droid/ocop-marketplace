import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { ApprovalStatus } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra query params cho API `GET /api/v1/admin/cooperatives`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` và cho phép lọc thêm theo `status`.
 */
export class ListCooperativesQueryDto extends PaginationQueryDto {
  // Lọc hồ sơ HTX theo trạng thái duyệt: PENDING | APPROVED | REJECTED
  @IsOptional()
  @IsEnum(ApprovalStatus, {
    message: 'status chỉ chấp nhận PENDING, APPROVED hoặc REJECTED',
  })
  status?: ApprovalStatus;
}
