import { Injectable } from '@nestjs/common';
import type { HtxCollectionItem } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: HTX xem danh sách chiến dịch mở đăng ký kèm trạng thái sản phẩm HTX đã nộp (`GET /api/v1/htx/collections`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`) để không truy vấn lặp bảng `cooperatives`.
 */
@Injectable()
export class ListHtxCollectionsUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  execute(coopId: string): Promise<HtxCollectionItem[]> {
    // Truy vấn danh sách chiến dịch đang kích hoạt kèm các sản phẩm chính HTX này đã đăng ký
    return this.queryRepo.listForHtx(coopId);
  }
}
