import { Injectable } from '@nestjs/common';
import type { ListAdminCollectionsQueryDto } from '../dto/list-admin-collections.query.dto.js';
import type { AdminCollectionItem } from '../interfaces/collection.interface.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin xem danh sách tất cả chiến dịch kèm trạng thái động (`GET /api/v1/admin/collections`).
 */
@Injectable()
export class ListAdminCollectionsUseCase {
  constructor(private readonly queryRepo: CollectionsQueryRepository) {}

  execute(query: ListAdminCollectionsQueryDto): Promise<{
    items: AdminCollectionItem[];
    page: number;
    total: number;
  }> {
    return this.queryRepo.listAdmin(query);
  }
}

