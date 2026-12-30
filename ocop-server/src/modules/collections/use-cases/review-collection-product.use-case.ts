import { Injectable } from '@nestjs/common';
import type { ReviewCollectionProductDto } from '../dto/review-collection-product.dto.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: Admin duyệt (`APPROVE`) hoặc từ chối (`REJECT`) sản phẩm trong chiến dịch (`PATCH /api/v1/admin/collections/:collectionId/products/:productId/review`).
 * Ủy quyền xử lý Transaction cho `CollectionsCommandRepository.reviewProduct` (bắt buộc lý do khi `REJECT` và kiểm tra lại điều kiện khi `APPROVE`).
 */
@Injectable()
export class ReviewCollectionProductUseCase {
  constructor(private readonly commandRepo: CollectionsCommandRepository) {}

  execute(
    collectionId: string,
    productId: string,
    adminUserId: string,
    dto: ReviewCollectionProductDto,
  ): Promise<CollectionSubmissionItem> {
    // Bước 1: Thực thi duyệt/từ chối sản phẩm trong Transaction và trả về bản ghi submission đã cập nhật
    return this.commandRepo.reviewProduct(
      collectionId,
      productId,
      adminUserId,
      dto,
    );
  }
}

