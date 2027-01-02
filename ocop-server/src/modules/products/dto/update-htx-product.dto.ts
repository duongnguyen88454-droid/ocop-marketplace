import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { IMAGE_URL_OR_BASE64_REGEX } from '../../../common/constants/image-url.constant.js';
import { WholesaleTierInputDto } from './wholesale-tier.dto.js';

/**
 * DTO kiểm tra dữ liệu đầu vào khi HTX sửa thông tin, bảng giá sỉ hoặc ẩn/hiện sản phẩm
 * (`PATCH /api/v1/htx/products/:productId`).
 */
export class UpdateHtxProductDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Mô tả sản phẩm không được để trống' })
  description?: string;

  @IsOptional()
  @IsArray({ message: 'images phải là danh sách ảnh' })
  @ArrayMinSize(1, { message: 'Sản phẩm phải có ít nhất 1 ảnh' })
  @ArrayMaxSize(5, { message: 'Sản phẩm chỉ được tải tối đa 5 ảnh' })
  @IsString({ each: true })
  @Matches(IMAGE_URL_OR_BASE64_REGEX, {
    each: true,
    message: 'Mỗi ảnh sản phẩm phải là URL ảnh hợp lệ',
  })
  images?: string[];

  @IsOptional()
  @IsBoolean({ message: 'isPerishable phải là kiểu boolean' })
  isPerishable?: boolean;

  @IsOptional()
  @IsNumber({}, { message: 'weightKg phải là số' })
  @IsPositive({ message: 'weightKg phải lớn hơn 0' })
  weightKg?: number;

  @IsOptional()
  @IsBoolean({ message: 'isActive phải là kiểu boolean' })
  isActive?: boolean;

  @IsOptional()
  @IsArray({ message: 'tiers phải là danh sách bậc giá bán sỉ' })
  @ArrayMinSize(1, { message: 'Sản phẩm phải có ít nhất 1 bậc giá bán sỉ' })
  @ValidateNested({ each: true })
  @Type(() => WholesaleTierInputDto)
  tiers?: WholesaleTierInputDto[];
}
