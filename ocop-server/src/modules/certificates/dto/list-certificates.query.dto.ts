import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { ApprovalStatus } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra query params cho API `GET /api/v1/admin/certificates`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` và hỗ trợ lọc theo `keyword`, `starRating`, `status`.
 */
export class ListCertificatesQueryDto extends PaginationQueryDto {
  // Từ khóa tìm theo tên sản phẩm, tên HTX hoặc số quyết định OCOP
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  // Lọc theo hạng sao OCOP: 3 | 4 | 5
  @IsOptional()
  @IsIn(['3', '4', '5'], {
    message: 'starRating chỉ chấp nhận 3, 4 hoặc 5',
  })
  starRating?: '3' | '4' | '5';

  // Lọc theo trạng thái chứng nhận OCOP: PENDING | APPROVED | REJECTED
  @IsOptional()
  @IsEnum(ApprovalStatus, {
    message: 'status chỉ chấp nhận PENDING, APPROVED hoặc REJECTED',
  })
  status?: ApprovalStatus;
}
