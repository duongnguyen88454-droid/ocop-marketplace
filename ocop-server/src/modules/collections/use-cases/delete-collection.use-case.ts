import { Injectable } from '@nestjs/common';
import type { DeletedCollectionResult } from '../interfaces/collection.interface.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';

/**
 * Use Case: Admin xóa vĩnh viễn một chiến dịch ở trạng thái Nháp (`DELETE /api/v1/admin/collections/:collectionId`).
 * Chỉ cho phép xóa khi chiến dịch chưa từng kích hoạt (`publishedAt === null`) và chưa có bất kỳ sản phẩm nào đăng ký.
 */
@Injectable()
export class DeleteCollectionUseCase {
  constructor(private readonly commandRepo: CollectionsCommandRepository) {}

  execute(collectionId: string): Promise<DeletedCollectionResult> {
    return this.commandRepo.deleteDraftInTransaction(collectionId);
  }
}

