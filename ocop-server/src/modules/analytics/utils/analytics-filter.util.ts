import { BadRequestException } from '@nestjs/common';
import {
  PROVINCE_CODES_BY_REGION_V2,
  VIETNAM_PROVINCES_V2,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import type { AdminAnalyticsFilterQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type { ResolvedAdminAnalyticsFilters } from '../interfaces/admin-analytics.interface.js';

const DEFAULT_LOOKBACK_DAYS = 29; // 30 ngày gồm hôm nay

/**
 * Chuẩn hóa khoảng thời gian lọc `from..to` theo múi giờ Việt Nam (`UTC+7`).
 */
export function resolveAnalyticsFilters(
  dto: AdminAnalyticsFilterQueryDto,
  now: Date = new Date(),
): ResolvedAdminAnalyticsFilters {
  const toDate = dto.to?.trim() || getTodayVnDateString(now);
  const fromDate =
    dto.from?.trim() ||
    getTodayVnDateString(
      new Date(now.getTime() - DEFAULT_LOOKBACK_DAYS * 86_400_000),
    );

  const startAt = new Date(`${fromDate}T00:00:00+07:00`);
  const endAt = new Date(`${toDate}T23:59:59.999+07:00`);

  if (
    Number.isNaN(startAt.getTime()) ||
    Number.isNaN(endAt.getTime()) ||
    getTodayVnDateString(startAt) !== fromDate ||
    getTodayVnDateString(endAt) !== toDate ||
    fromDate > toDate
  ) {
    throw new BadRequestException({
      code: 'INVALID_ANALYTICS_DATE_RANGE',
      message: 'Khoảng ngày lọc không hợp lệ (from phải <= to)',
    });
  }

  return {
    range: { fromDate, toDate, startAt, endAt },
    region: dto.region,
    provinceCode: dto.provinceCode,
    coopId: dto.coopId,
    categoryId: dto.categoryId,
    channel: dto.channel?.trim() || undefined,
    channelNormalized: dto.channel?.trim().toUpperCase() || undefined,
    isPerishable: dto.isPerishable,
    ocopStar: dto.ocopStar ? Number(dto.ocopStar) : undefined,
  };
}

/**
 * Lấy danh sách mã tỉnh hợp lệ khi kết hợp filter `provinceCode` và `region`.
 */
export function resolveTargetProvinceCodes(
  region?: VietnamRegion,
  provinceCode?: string,
): string[] | null {
  if (provinceCode) {
    return [provinceCode];
  }
  if (region) {
    return PROVINCE_CODES_BY_REGION_V2[region];
  }
  return null;
}

function stripVietnameseTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

const PROVINCE_MATCH_TOKENS = VIETNAM_PROVINCES_V2.map((p) => {
  const shortName = p.name
    .replace(/^Thành phố\s+/i, '')
    .replace(/^Tỉnh\s+/i, '');
  return {
    code: p.code,
    token: stripVietnameseTones(shortName),
    fullToken: stripVietnameseTones(p.name),
  };
});

/**
 * Suy đoán mã tỉnh 34 tỉnh V2 từ chuỗi `shipping_address` của đơn hàng (phục vụ góc nhìn `demand` trên bản đồ).
 */
export function matchProvinceCodeFromAddress(address: string): string | null {
  if (!address) return null;
  const normalized = stripVietnameseTones(address);
  // Ưu tiên khớp tên đầy đủ hoặc dạng ngắn (kèm viết tắt TP.HCM / HCM)
  if (
    normalized.includes('tp.hcm') ||
    normalized.includes('tphcm') ||
    normalized.includes('sai gon') ||
    normalized.includes('ho chi minh')
  ) {
    return '79';
  }
  for (const item of PROVINCE_MATCH_TOKENS) {
    if (
      normalized.includes(item.fullToken) ||
      normalized.includes(item.token)
    ) {
      return item.code;
    }
  }
  return null;
}
