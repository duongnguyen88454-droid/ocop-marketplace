import { Injectable } from '@nestjs/common';
import type { UpdateCollectionDto } from '../dto/update-collection.dto.js';
import type { AdminCollectionItem } from '../interfaces/collection.interface.js';
import { toAdminCollectionItem } from '../mappers/collection.mapper.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin cập nhật tiêu đề, mô tả, banner, độ ưu tiên hoặc bật/tắt chiến dịch (`PATCH /api/v1/admin/collections/:collectionId`).
 */
@Injectable()
export class UpdateCollectionUseCase {
  constructor(
    private readonly queryRepo: CollectionsQueryRepository,
    private readonly commandRepo: CollectionsCommandRepository,
  ) {}

  async execute(
    collectionId: string,
    dto: UpdateCollectionDto,
  ): Promise<AdminCollectionItem> {
    // Bước 1: Chuẩn hóa dữ liệu patch (giữ undefined nếu client không gửi trường) và cập nhật DB (404 nếu không tồn tại)
    const updated = await this.commandRepo.update(collectionId, {
      title: dto.title?.trim(),
      description:
        dto.description === undefined
          ? undefined
          : dto.description?.trim() || null,
      bannerUrl:
        dto.bannerUrl === undefined ? undefined : dto.bannerUrl?.trim() || null,
      priority: dto.priority,
      isActive: dto.isActive,
    });

    // Bước 2: Lấy lại bộ đếm PENDING/APPROVED và ánh xạ sang AdminCollectionItem
    const counts = await this.queryRepo.getCountsForOne(updated.id);
    return toAdminCollectionItem(updated, counts);
  }
}

