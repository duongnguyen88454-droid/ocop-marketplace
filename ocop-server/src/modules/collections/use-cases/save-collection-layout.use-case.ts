import { Injectable } from '@nestjs/common';
import type { SaveCollectionLayoutDto } from '../dto/save-collection-layout.dto.js';
import type { AdminCollectionItem } from '../interfaces/collection.interface.js';
import { toAdminCollectionItem } from '../mappers/collection.mapper.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin lưu bố cục Puck Page Builder (`layout_config`) và đồng bộ thứ tự sản phẩm đã duyệt
 * (`PATCH /api/v1/admin/collections/:collectionId/layout`).
 */
@Injectable()
export class SaveCollectionLayoutUseCase {
  constructor(
    private readonly commandRepo: CollectionsCommandRepository,
    private readonly queryRepo: CollectionsQueryRepository,
  ) {}

  async execute(
    collectionId: string,
    dto: SaveCollectionLayoutDto,
  ): Promise<AdminCollectionItem> {
    // Bước 1: Lưu layoutConfig & đồng bộ sortOrder trong 1 Transaction (404 nếu không có, 409 nếu đã ENDED)
    const saved = await this.commandRepo.saveLayoutInTransaction(
      collectionId,
      dto.layoutConfig ?? null,
      dto.productIds,
    );

    // Bước 2: Lấy lại bộ đếm PENDING/APPROVED và ánh xạ sang AdminCollectionItem
    const counts = await this.queryRepo.getCountsForOne(saved.id);
    return toAdminCollectionItem(saved, counts);
  }
}

