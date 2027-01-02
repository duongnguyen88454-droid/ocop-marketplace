import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/**
 * Kiểu dữ liệu trả về chuẩn cho mọi API có phân trang (Pagination).
 * Khớp với cấu trúc `{ items, page, total }` trong `openapi.yaml`.
 */
export interface PaginatedResult<T> {
  items: T[];
  page: number;
  total: number;
}

/**
 * DTO dùng chung để kiểm tra tham số `?page=...&limit=...` trên query string.
 * Lưu ý: Query params từ URL luôn là string, nên cần `@Type(() => Number)`
 * (kết hợp ValidationPipe { transform: true } trong main.ts) để tự ép kiểu sang số nguyên.
 */
export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page phải là số nguyên' })
  @Min(1, { message: 'page tối thiểu là 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit phải là số nguyên' })
  @Min(1, { message: 'limit tối thiểu là 1' })
  @Max(100, { message: 'limit tối đa là 100' })
  limit?: number = 10;
}

