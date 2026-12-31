import { Injectable } from '@nestjs/common';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: HTX rút sản phẩm khỏi chiến dịch (`PATCH /api/v1/htx/collections/:collectionId/products/:productId/withdraw`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class WithdrawCollectionProductUseCase {
  constructor(private readonly commandRepo: CollectionsCommandRepository) {}

  execute(
    coopId: string,
    collectionId: string,
    productId: string,
  ): Promise<CollectionSubmissionItem> {
    // Chạy Transaction rút sản phẩm (cho rút PENDING tự do; chặn 409 nếu APPROVED khi chiến dịch đang LIVE)
    return this.commandRepo.withdrawProduct(collectionId, coopId, productId);
  }
}
