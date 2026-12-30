import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { slugifyVietnamese } from '../../stories/utils/story-content.util.js';
import type { CreateCollectionDto } from '../dto/create-collection.dto.js';
import type { AdminCollectionItem } from '../interfaces/collection.interface.js';
import { toAdminCollectionItem } from '../mappers/collection.mapper.js';
import { CollectionsCommandRepository } from '../repositories/collections-command.repository.js';
import { CollectionsQueryRepository } from '../repositories/collections-query.repository.js';

/**
 * Use Case: Admin tạo chiến dịch / bộ sưu tập mới (`POST /api/v1/admin/collections`).
 * Validate mốc thời gian: `registrationStart <= registrationDeadline < startDate < endDate` và `slug` duy nhất.
 */
@Injectable()
export class CreateCollectionUseCase {
  constructor(
    private readonly queryRepo: CollectionsQueryRepository,
    private readonly commandRepo: CollectionsCommandRepository,
  ) { }

  async execute(dto: CreateCollectionDto): Promise<AdminCollectionItem> {
    // Bước 1: Parse và kiểm tra thứ tự mốc thời gian bắt buộc (vi phạm -> 400)
    const registrationStart = new Date(dto.registrationStart);
    const registrationDeadline = new Date(dto.registrationDeadline);
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    if (
      !(registrationStart <= registrationDeadline) ||
      !(registrationDeadline < startDate) ||
      !(startDate < endDate)
    ) {
      throw new BadRequestException({
        code: 'INVALID_COLLECTION_DATES',
        message:
          'Mốc thời gian thiết lập không hợp lệ',
      });
    }

    // Bước 2: Chuẩn hóa slug SEO từ dto.slug (hoặc tự sinh từ title) và kiểm tra tính hợp lệ (400)
    const slug = slugifyVietnamese(dto.slug?.trim() || dto.title);
    if (!slug) {
      throw new BadRequestException({
        code: 'INVALID_SLUG',
        message: 'Không thể tạo đường dẫn SEO hợp lệ từ tiêu đề này',
      });
    }

    // Bước 3: Kiểm tra slug chưa bị trùng ở chiến dịch khác (trùng -> 409)
    if (await this.queryRepo.existsBySlug(slug)) {
      throw new ConflictException({
        code: 'COLLECTION_SLUG_EXISTS',
        message: `Đường dẫn "${slug}" đã tồn tại ở một chiến dịch khác`,
      });
    }

    // Bước 4: Lưu chiến dịch mới với các giá trị mặc định và ánh xạ sang chuẩn AdminCollectionItem
    const saved = await this.commandRepo.create({
      slug,
      title: dto.title.trim(),
      description: dto.description?.trim() || null,
      bannerUrl: dto.bannerUrl?.trim() || null,
      seasonTag: dto.seasonTag ?? 'MUA_VU',
      priority: dto.priority ?? 0,
      registrationStart,
      registrationDeadline,
      startDate,
      endDate,
      maxProductsPerCoop: dto.maxProductsPerCoop ?? 3,
      minOcopStar: dto.minOcopStar ?? null,
      minAvailableStock: dto.minAvailableStock ?? null,
    });

    return toAdminCollectionItem(saved, { pendingCount: 0, approvedCount: 0 });
  }
}
