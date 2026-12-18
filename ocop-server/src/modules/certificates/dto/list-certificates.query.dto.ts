import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { ApprovalStatus } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra query params cho API `GET /api/v1/admin/certificates`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` và cho phép lọc thêm theo trạng thái duyệt.
 */
export class ListCertificatesQueryDto extends PaginationQueryDto {
  // Lọc theo trạng thái chứng nhận OCOP: PENDING | APPROVED | REJECTED
  @IsOptional()
  @IsEnum(ApprovalStatus, {
    message: 'status chỉ chấp nhận PENDING, APPROVED hoặc REJECTED',
  })
  status?: ApprovalStatus;
}
