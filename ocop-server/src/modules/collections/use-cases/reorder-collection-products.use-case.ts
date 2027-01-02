import { Injectable } from '@nestjs/common';
import type { ReorderCollectionProductsDto } from '../dto/reorder-collection-products.dto.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: Admin sắp xếp lại thứ tự hiển thị (`sortOrder`) cho các sản phẩm đã duyệt trong chiến dịch
 * (`PATCH /api/v1/admin/collections/:collectionId/products/reorder`).
 */
@Injectable()
export class ReorderCollectionProductsUseCase {
  constructor(private readonly commandRepo: CollectionsCommandRepository) {}

  execute(
    collectionId: string,
    dto: ReorderCollectionProductsDto,
  ): Promise<CollectionSubmissionItem[]> {
    return this.commandRepo.reorderApprovedProducts(
      collectionId,
      dto.productIds,
    );
  }
}

