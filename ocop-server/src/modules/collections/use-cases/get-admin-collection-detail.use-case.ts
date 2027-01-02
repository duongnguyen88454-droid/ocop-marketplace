import { Injectable, NotFoundException } from '@nestjs/common';
import type { AdminCollectionItem } from '../interfaces/collection.interface.js';
import { toAdminCollectionItem } from '../mappers/collection.mapper.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin lấy chi tiết 1 chiến dịch / bộ sưu tập theo UUID (`GET /api/v1/admin/collections/:collectionId`).
 * Trả về đầy đủ cấu hình, trạng thái động 7 giai đoạn và bộ đếm `pendingCount` / `approvedCount`.
 */
@Injectable()
export class GetAdminCollectionDetailUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  async execute(collectionId: string): Promise<AdminCollectionItem> {
    // Bước 1: Đọc song song bản ghi chiến dịch và bộ đếm sản phẩm PENDING/APPROVED (không tồn tại -> 404)
    const [collection, counts] = await Promise.all([
      this.queryRepo.findById(collectionId),
      this.queryRepo.getCountsForOne(collectionId),
    ]);

    if (!collection) {
      throw new NotFoundException({
        code: 'COLLECTION_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch',
      });
    }

    // Bước 2: Ánh xạ sang AdminCollectionItem kèm trạng thái động tại thời điểm hiện tại
    return toAdminCollectionItem(collection, counts);
  }
}

