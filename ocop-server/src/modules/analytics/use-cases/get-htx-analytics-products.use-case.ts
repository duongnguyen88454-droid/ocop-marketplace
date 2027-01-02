import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsFilterQueryDto } from '../dto/htx-analytics-filter.query.dto.js';
import type {
  HtxAnalyticsProductsResponse,
  HtxProductPerformanceItem,
} from '../interfaces/htx-analytics.interface.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';
import { HtxTrafficAnalyticsRepository } from '../repositories/htx-traffic-analytics.repository.js';
import { HtxAnalyticsContextService } from '../services/htx-analytics-context.service.js';

/**
 * Use Case: HTX phân tích hiệu suất từng sản phẩm OCOP (doanh số, tồn kho FEFO, lượt xem & tỷ lệ thêm giỏ).
 */
@Injectable()
export class GetHtxAnalyticsProductsUseCase {
  constructor(
    private readonly contextService: HtxAnalyticsContextService,
    private readonly commerceRepo: HtxCommerceAnalyticsRepository,
    private readonly trafficRepo: HtxTrafficAnalyticsRepository,
  ) {}

  async execute(
    coopId: string,
    dto: HtxAnalyticsFilterQueryDto,
  ): Promise<HtxAnalyticsProductsResponse> {
    const filters = await this.contextService.resolve(coopId, dto);

    // Bước 1: Lấy song song doanh số + tồn lô FEFO (neondb) và lượt xem/thêm giỏ (ocop_analytics)
    const [commerceRows, trafficRows] = await Promise.all([
      this.commerceRepo.getProductCommerceMetrics(filters),
      this.trafficRepo.getProductTrafficMetrics(filters),
    ]);

    const trafficMap = new Map(trafficRows.map((r) => [r.productId, r]));

    // Bước 2: Trộn chỉ số và sắp xếp theo doanh thu giảm dần
    const items: HtxProductPerformanceItem[] = commerceRows
      .map((item) => {
        const traffic = trafficMap.get(item.productId);
        const productViews = traffic?.productViews ?? 0;
        const addToCartCount = traffic?.addToCartCount ?? 0;
        return {
          ...item,
          productViews,
          addToCartCount,
          viewToCartRate:
            productViews > 0
              ? Math.round((addToCartCount / productViews) * 10000) / 100
              : 0,
        };
      })
      .sort((a, b) => b.revenueInPeriod - a.revenueInPeriod);

    return {
      coopId,
      range: {
        from: filters.range.fromDate,
        to: filters.range.toDate,
      },
      items,
    };
  }
}
