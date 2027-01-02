import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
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

export const YYYY_MM_DD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const ANALYTICS_CHANNEL_FILTERS = [
  'STORY',
  'COLLECTION',
  'QR',
  'SEARCH',
  'DIRECT',
  'OTHER',
] as const;
export type AnalyticsChannelFilter = (typeof ANALYTICS_CHANNEL_FILTERS)[number];

export const ANALYTICS_PROVINCE_METRICS = [
  'supply',
  'demand',
  'traffic',
] as const;
export type AnalyticsProvinceMetric =
  (typeof ANALYTICS_PROVINCE_METRICS)[number];

export const ANALYTICS_GRANULARITIES = ['day', 'week'] as const;
export type AnalyticsGranularity = (typeof ANALYTICS_GRANULARITIES)[number];

export const ANALYTICS_DRILL_DOWN_TYPES = [
  'orders',
  'products',
  'security',
] as const;
export type AnalyticsDrillDownType = (typeof ANALYTICS_DRILL_DOWN_TYPES)[number];

export const ANALYTICS_SECURITY_CATEGORIES = [
  'payment_failed',
  'order_cancelled',
  'bot_traffic',
  'login_anomaly',
] as const;
export type AnalyticsSecurityCategory =
  (typeof ANALYTICS_SECURITY_CATEGORIES)[number];

export function parseOptionalBoolean(value: unknown): unknown {
  if (value === undefined || value === null || value === '') return undefined;
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  return value;
}

/**
 * DTO bộ lọc toàn cục dùng chung cho mọi API Dashboard Admin BI (hỗ trợ Cross-filtering).
 */
export class AdminAnalyticsFilterQueryDto {
  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, { message: 'from phải có dạng YYYY-MM-DD' })
  from?: string;

  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, { message: 'to phải có dạng YYYY-MM-DD' })
  to?: string;

  @IsOptional()
  @IsIn(VIETNAM_REGIONS, {
    message: 'region chỉ chấp nhận NORTH, CENTRAL hoặc SOUTH',
  })
  region?: VietnamRegion;

  @IsOptional()
  @Transform(({ value }) => normalizeProvinceCodeV2(value))
  @IsIn(VALID_PROVINCE_CODES_V2, {
    message: 'provinceCode không nằm trong danh mục 34 tỉnh/thành v2',
  })
  provinceCode?: string;

  @IsOptional()
  @IsUUID('4', { message: 'coopId phải là UUID v4 hợp lệ' })
  coopId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'categoryId phải là UUID v4 hợp lệ' })
  categoryId?: string;

  @IsOptional()
  @IsString({ message: 'channel phải là chuỗi ký tự' })
  @MaxLength(100, { message: 'channel tối đa 100 ký tự' })
  channel?: string;

  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean({ message: 'isPerishable phải là boolean' })
  isPerishable?: boolean;

  @IsOptional()
  @IsIn(['3', '4', '5'], { message: 'ocopStar chỉ chấp nhận 3, 4 hoặc 5' })
  ocopStar?: '3' | '4' | '5';
}

// Admin hỗ trợ thêm kỳ theo tháng.
const ADMIN_GRANULARITIES = [...ANALYTICS_GRANULARITIES, 'month'] as const;
export type AdminGranularity = (typeof ADMIN_GRANULARITIES)[number];

export class AdminAnalyticsTimeSeriesQueryDto extends AdminAnalyticsFilterQueryDto {
  @IsOptional()
  @IsIn(ADMIN_GRANULARITIES, {
    message: 'granularity chỉ chấp nhận day, week hoặc month',
  })
  granularity?: AdminGranularity = 'day';
}

export class AdminAnalyticsProvincesQueryDto extends AdminAnalyticsFilterQueryDto {
  @IsOptional()
  @IsIn(ANALYTICS_PROVINCE_METRICS, {
    message: 'metric chỉ chấp nhận supply, demand hoặc traffic',
  })
  metric?: AnalyticsProvinceMetric = 'supply';
}

export class AdminAnalyticsDrillDownQueryDto extends AdminAnalyticsFilterQueryDto {
  @IsIn(ANALYTICS_DRILL_DOWN_TYPES, {
    message: 'type chỉ chấp nhận orders, products hoặc security',
  })
  type: AnalyticsDrillDownType;

  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, { message: 'date phải có dạng YYYY-MM-DD' })
  date?: string;

  @IsOptional()
  @IsIn(ANALYTICS_SECURITY_CATEGORIES, {
    message: 'alertCategory không hợp lệ',
  })
  alertCategory?: AnalyticsSecurityCategory;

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
