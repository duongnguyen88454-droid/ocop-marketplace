import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import type { ProductCertificateStatus } from '../interfaces/htx-product.interface.js';

const CERTIFICATE_STATUS_VALUES: ProductCertificateStatus[] = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'EXPIRED',
];

/**
 * DTO kiểm tra query params cho API `GET /api/v1/htx/products`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` và hỗ trợ lọc theo `keyword`, `isActive`, `certificateStatus`.
 */
export class ListHtxProductsQueryDto extends PaginationQueryDto {
  // Từ khóa tìm theo tên sản phẩm
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  // Lọc theo trạng thái đang mở bán (true) hay đang ẩn (false)
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value; // undefined => do người dùng không chọn lọc
  })
  @IsBoolean({ message: 'Chỉ chấp nhận giá trị true hoặc false' })
  isActive?: boolean;

  // Lọc theo trạng thái chứng nhận OCOP mới nhất (gồm cả EXPIRED khi đã hết hạn)
  @IsOptional()
  @IsIn(CERTIFICATE_STATUS_VALUES, {
    message:
      'certificateStatus chỉ chấp nhận PENDING, APPROVED, REJECTED hoặc EXPIRED',
  })
  certificateStatus?: ProductCertificateStatus;
}

