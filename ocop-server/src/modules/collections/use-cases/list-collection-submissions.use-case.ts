import { Injectable, NotFoundException } from '@nestjs/common';
import type { ListCollectionSubmissionsQueryDto } from '../dto/list-collection-submissions.query.dto.js';
import type { CollectionSubmissionItem } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin xem danh sách sản phẩm HTX nộp vào chiến dịch (`GET /api/v1/admin/collections/:collectionId/submissions`).
 */
@Injectable()
export class ListCollectionSubmissionsUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  async execute(
    collectionId: string,
    query: ListCollectionSubmissionsQueryDto,
  ): Promise<CollectionSubmissionItem[]> {
    // Bước 1: Kiểm tra chiến dịch tồn tại trước khi liệt kê sản phẩm đăng ký (404 nếu không có)
    const collection = await this.queryRepo.findById(collectionId);
    if (!collection) {
      throw new NotFoundException({
        code: 'COLLECTION_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch',
      });
    }

    // Bước 2: Trả về danh sách sản phẩm đã nộp (lọc theo query.status nếu có)
    return this.queryRepo.listSubmissions(collectionId, query.status);
  }
}

