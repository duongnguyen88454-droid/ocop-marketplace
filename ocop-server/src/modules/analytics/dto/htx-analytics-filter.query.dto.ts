import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  ANALYTICS_GRANULARITIES,
  type AnalyticsGranularity,
  parseOptionalBoolean,
  YYYY_MM_DD_REGEX,
} from './admin-analytics-filter.query.dto.js';

/**
 * DTO bộ lọc dùng chung cho Dashboard HTX Seller (`/api/v1/htx/analytics/*`).
 * `coopId` không nhận từ query mà luôn trích xuất trực tiếp từ `@CurrentCooperative()` để chống truy cập chéo HTX.
 */
export class HtxAnalyticsFilterQueryDto {
  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, { message: 'from phải có dạng YYYY-MM-DD' })
  from?: string;

  @IsOptional()
  @Matches(YYYY_MM_DD_REGEX, { message: 'to phải có dạng YYYY-MM-DD' })
  to?: string;

  @IsOptional()
  @IsUUID('4', { message: 'productId phải là UUID v4 hợp lệ' })
  productId?: string;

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

/**
 * DTO mở rộng chọn đơn vị gộp thời gian ngày/tuần cho chuỗi thời gian doanh thu HTX.
 */
export class HtxAnalyticsTimeSeriesQueryDto extends HtxAnalyticsFilterQueryDto {
  @IsOptional()
  @IsIn(ANALYTICS_GRANULARITIES, {
    message: 'granularity chỉ chấp nhận day hoặc week',
  })
  granularity?: AnalyticsGranularity = 'day';
}
