import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

/**
 * DTO kiểm tra tham số truy vấn cho API gợi ý tìm kiếm `GET /api/v1/search/suggest`.
 * - `q`: từ khóa tìm kiếm (bắt buộc, 1–100 ký tự).
 * - `limit`: số lượng sản phẩm gợi ý tối đa (mặc định 5, tối đa 5).
 */
export class SearchSuggestQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Từ khóa tìm kiếm (q) phải là chuỗi' })
  @MinLength(1, { message: 'Từ khóa tìm kiếm không được để trống' })
  @MaxLength(100, { message: 'Từ khóa tìm kiếm tối đa 100 ký tự' })
  q!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit phải là số nguyên' })
  @Min(1, { message: 'limit tối thiểu là 1' })
  @Max(5, { message: 'limit tối đa là 5 sản phẩm gợi ý' })
  limit?: number = 5;
}

