import { Injectable } from '@nestjs/common';
import type { HtxAnalyticsAlertsAndBatchesResponse } from '../interfaces/htx-analytics.interface.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';

/**
 * Use Case: HTX xem nhanh danh sách cần xử lý: đơn chờ SLA 24h, lô sắp/đã hết hạn còn tồn, khiếu nại & sổ cái escrow.
 */
@Injectable()
export class GetHtxAnalyticsAlertsAndBatchesUseCase {
  constructor(private readonly commerceRepo: HtxCommerceAnalyticsRepository) {}

  execute(
    coopId: string,
    productId?: string,
  ): Promise<HtxAnalyticsAlertsAndBatchesResponse> {
    return this.commerceRepo.getAlertsAndBatches(coopId, productId);
  }
}
