import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  normalizeProvinceCodeV2,
  VALID_PROVINCE_CODES_V2,
  VIETNAM_REGIONS,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';

export const PUBLIC_PRODUCT_SORT_OPTIONS = [
  'relevance',
  'newest',
  'best_selling',
  'rating',
  'price_asc',
  'price_desc',
] as const;

export type PublicProductSortBy = (typeof PUBLIC_PRODUCT_SORT_OPTIONS)[number];

/**
 * DTO kiểm tra tham số lọc/sắp xếp cho API công khai `GET /api/v1/products` (#7).
 * Mặc định `page = 1`, `limit = 12` theo đúng thiết kế trong `openapi.yaml`.
 */
export class ListPublicProductsQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  @IsOptional()
  @Transform(({ value }) =>
    value === undefined || value === null || value === ''
      ? undefined
      : String(value),
  )
  @IsIn(['3', '4', '5'], {
    message: 'ocopStar chỉ chấp nhận 3, 4 hoặc 5',
  })
  ocopStar?: '3' | '4' | '5';

  @IsOptional()
  @Transform(({ value }) => normalizeProvinceCodeV2(value))
  @IsString()
  @IsIn(VALID_PROVINCE_CODES_V2, {
    message: 'provinceCode không thuộc danh mục 34 tỉnh/thành phố hợp lệ',
  })
  provinceCode?: string;

  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim()
      ? value.trim().toUpperCase()
      : undefined,
  )
  @IsIn(VIETNAM_REGIONS, {
    message: 'region chỉ chấp nhận NORTH, CENTRAL hoặc SOUTH',
  })
  region?: VietnamRegion;

  @IsOptional()
  @IsUUID('4', { message: 'coopId phải là UUID hợp lệ' })
  coopId?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    if (value === true || value === 'true') {
      return true;
    }
    if (value === false || value === 'false') {
      return false;
    }
    return value;
  })
  @IsBoolean({ message: 'isPerishable chỉ chấp nhận true hoặc false' })
  isPerishable?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'minPrice phải là số' })
  @Min(0, { message: 'minPrice không được âm' })
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'maxPrice phải là số' })
  @Min(0, { message: 'maxPrice không được âm' })
  maxPrice?: number;

  @IsOptional()
  @IsIn(PUBLIC_PRODUCT_SORT_OPTIONS, {
    message:
      'sortBy chỉ chấp nhận relevance, newest, best_selling, rating, price_asc hoặc price_desc',
  })
  sortBy?: PublicProductSortBy;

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
  limit?: number = 12;
}
