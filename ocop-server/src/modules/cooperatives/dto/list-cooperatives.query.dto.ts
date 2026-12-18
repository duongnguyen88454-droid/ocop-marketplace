import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { ApprovalStatus } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra query params cho API `GET /api/v1/admin/cooperatives`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` và hỗ trợ lọc theo `keyword`, `status`.
 */
export class ListCooperativesQueryDto extends PaginationQueryDto {
  // Từ khóa tìm theo tên hợp tác xã, tên người đại diện hoặc email
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  // Lọc hồ sơ HTX theo trạng thái duyệt: PENDING | APPROVED | REJECTED
  @IsOptional()
  @IsEnum(ApprovalStatus, {
    message: 'status chỉ chấp nhận PENDING, APPROVED hoặc REJECTED',
  })
  status?: ApprovalStatus;
}
