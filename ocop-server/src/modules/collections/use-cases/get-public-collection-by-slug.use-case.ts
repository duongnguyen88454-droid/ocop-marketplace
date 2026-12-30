import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicCollectionDetail } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 chiến dịch đang LIVE theo slug kèm sản phẩm đã duyệt (`GET /api/v1/collections/:slug`).
 */
@Injectable()
export class GetPublicCollectionBySlugUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  async execute(slug: string): Promise<PublicCollectionDetail> {
    // Bước 1: Tìm chi tiết chiến dịch đang LIVE theo slug kèm danh sách sản phẩm đã duyệt
    const detail = await this.queryRepo.findPublicDetailBySlug(slug);

    // Bước 2: Trả 404 nếu chiến dịch không tồn tại, đang tắt hoặc ngoài khung giờ LIVE
    if (!detail) {
      throw new NotFoundException({
        code: 'COLLECTION_NOT_FOUND',
        message: 'Không tìm thấy bộ sưu tập hoặc chiến dịch đã kết thúc',
      });
    }
    return detail;
  }
}

