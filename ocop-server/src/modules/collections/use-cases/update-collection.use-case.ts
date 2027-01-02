import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
    // Bước 1: Tải chiến dịch hiện có & số sản phẩm PENDING/APPROVED song song (không tồn tại -> 404)
    const [existing, counts] = await Promise.all([
      this.queryRepo.findById(collectionId),
      this.queryRepo.getCountsForOne(collectionId),
    ]);
    if (!existing) {
      throw new NotFoundException({
        code: 'COLLECTION_NOT_FOUND',
        message: 'Không tìm thấy chiến dịch',
      });
    }

    const now = new Date();
    const hasActiveSubmissions = counts.pendingCount + counts.approvedCount > 0;

    // Bước 2: Parse các mốc thời gian mới (nếu có gửi lên)
    const nextRegStart =
      dto.registrationStart !== undefined
        ? new Date(dto.registrationStart)
        : existing.registrationStart;
    const nextRegDeadline =
      dto.registrationDeadline !== undefined
        ? new Date(dto.registrationDeadline)
        : existing.registrationDeadline;
    const nextStartDate =
      dto.startDate !== undefined ? new Date(dto.startDate) : existing.startDate;
    const nextEndDate =
      dto.endDate !== undefined ? new Date(dto.endDate) : existing.endDate;

    // Bước 3: Áp dụng quy tắc khóa theo giai đoạn khi đã có HTX đăng ký sản phẩm (vi phạm -> 409)
    if (hasActiveSubmissions) {
      const criteriaChanged =
        (dto.maxProductsPerCoop !== undefined &&
          dto.maxProductsPerCoop !== existing.maxProductsPerCoop) ||
        (dto.minOcopStar !== undefined &&
          dto.minOcopStar !== existing.minOcopStar) ||
        (dto.minAvailableStock !== undefined &&
          dto.minAvailableStock !== existing.minAvailableStock);

      if (criteriaChanged) {
        throw new ConflictException({
          code: 'COLLECTION_CRITERIA_LOCKED',
          message:
            'Không thể thay đổi tiêu chí đăng ký khi chiến dịch đã có sản phẩm tham gia',
        });
      }

      if (
        (dto.registrationStart !== undefined &&
          nextRegStart.getTime() !== existing.registrationStart.getTime()) ||
        (dto.startDate !== undefined &&
          nextStartDate.getTime() !== existing.startDate.getTime())
      ) {
        throw new ConflictException({
          code: 'COLLECTION_SCHEDULE_LOCKED',
          message:
            'Không thể thay đổi ngày mở đăng ký hoặc ngày bắt đầu khi đã có sản phẩm tham gia',
        });
      }

      if (
        (dto.registrationDeadline !== undefined &&
          nextRegDeadline < existing.registrationDeadline) ||
        (dto.endDate !== undefined && nextEndDate < existing.endDate)
      ) {
        throw new ConflictException({
          code: 'COLLECTION_SCHEDULE_LOCKED',
          message:
            'Khi đã có sản phẩm tham gia, chỉ cho phép gia hạn thêm hạn đăng ký hoặc ngày kết thúc',
        });
      }
    }

    // Bước 4: Validate lại toàn bộ thứ tự mốc thời gian sau khi ghép thay đổi (vi phạm -> 400)
    if (
      !(nextRegStart <= nextRegDeadline) ||
      !(nextRegDeadline < nextStartDate) ||
      !(nextStartDate < nextEndDate)
    ) {
      throw new BadRequestException({
        code: 'INVALID_COLLECTION_DATES',
        message: 'Mốc thời gian thiết lập không hợp lệ',
      });
    }

    // Bước 5: Nếu đang kích hoạt từ Nháp lần đầu -> đảm bảo chưa hết hạn (400) và chốt `publishedAt = now`
    let nextPublishedAt: Date | null | undefined;
    if (dto.isActive === true && !existing.publishedAt) {
      if (nextEndDate <= now) {
        throw new BadRequestException({
          code: 'INVALID_COLLECTION_DATES',
          message:
            'Không thể mở chiến dịch đã qua thời điểm kết thúc, vui lòng gia hạn trước',
        });
      }
      nextPublishedAt = now;
    }

    // Bước 6: Cập nhật bản ghi trong DB và ánh xạ sang AdminCollectionItem
    const updated = await this.commandRepo.update(collectionId, {
      title: dto.title?.trim(),
      description:
        dto.description === undefined
          ? undefined
          : dto.description?.trim() || null,
      bannerUrl:
        dto.bannerUrl === undefined ? undefined : dto.bannerUrl?.trim() || null,
      seasonTag:
        dto.seasonTag === undefined
          ? undefined
          : dto.seasonTag.trim() || 'Mùa vụ',
      priority: dto.priority,
      registrationStart:
        dto.registrationStart !== undefined ? nextRegStart : undefined,
      registrationDeadline:
        dto.registrationDeadline !== undefined ? nextRegDeadline : undefined,
      startDate: dto.startDate !== undefined ? nextStartDate : undefined,
      endDate: dto.endDate !== undefined ? nextEndDate : undefined,
      maxProductsPerCoop: dto.maxProductsPerCoop,
      minOcopStar: dto.minOcopStar,
      minAvailableStock: dto.minAvailableStock,
      isActive: dto.isActive,
      showOnHero: dto.showOnHero,
      publishedAt: nextPublishedAt,
    });

    return toAdminCollectionItem(updated, counts, now);
  }
}

