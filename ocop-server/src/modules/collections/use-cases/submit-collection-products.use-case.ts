import { Injectable } from '@nestjs/common';
import type { SubmitCollectionProductsDto } from '../dto/submit-collection-products.dto.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: HTX đăng ký sản phẩm tham gia chiến dịch (`POST /api/v1/htx/collections/:collectionId/products`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class SubmitCollectionProductsUseCase {
  constructor(private readonly commandRepo: CollectionsCommandRepository) {}

  execute(
    coopId: string,
    collectionId: string,
    dto: SubmitCollectionProductsDto,
  ): Promise<CollectionSubmissionItem[]> {
    // Chạy Transaction đăng ký sản phẩm với khóa pessimistic_read và kiểm tra đủ 6 tiêu chí
    return this.commandRepo.submitProductsInTransaction(
      collectionId,
      coopId,
      dto.productIds,
    );
  }
}
