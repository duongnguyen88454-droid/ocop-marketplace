import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpdateStoryDto } from '../dto/update-story.dto.js';
import type { ManageStoryItem } from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import {
  resolveRegionFromProvinceCode,
  validateStoryMarkdown,
} from '../utils/story-content.util.js';

/**
 * Use-case biên tập trực tiếp bài viết dành cho ADMIN (PATCH /api/v1/stories/:storyId với role ADMIN):
 * Sửa nội dung, ảnh bìa, vùng miền, thẻ SEO, sản phẩm đính kèm và vị trí ghim (không đổi slug để bảo toàn SEO).
 */
@Injectable()
export class UpdateAdminStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(
    storyId: string,
    dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra Markdown nếu có thay đổi (400) và tải bài viết 1 lần duy nhất (không có -> 404)
    if (dto.content !== undefined) {
      validateStoryMarkdown(dto.content);
    }

    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // Bước 2: Kiểm tra danh sách sản phẩm gắn kèm có tồn tại trên sàn (không hợp lệ -> 403)
    const uniqueProductIds =
      dto.productIds !== undefined ? Array.from(new Set(dto.productIds)) : null;

    if (uniqueProductIds && uniqueProductIds.length > 0) {
      const valid = await this.storiesRepo.findValidProducts(uniqueProductIds);
      if (valid.length !== uniqueProductIds.length) {
        throw new ForbiddenException('Có sản phẩm đính kèm không tồn tại');
      }
    }

    // Bước 3: Cập nhật các trường Admin gửi lên (không đụng `slug` để bảo toàn SEO)
    if (dto.title !== undefined) story.title = dto.title.trim();
    if (dto.coverImage !== undefined) story.coverImage = dto.coverImage;
    if (dto.content !== undefined) story.content = dto.content;
    if (dto.provinceCode !== undefined) {
      story.provinceCode = dto.provinceCode;
      story.region =
        dto.region ?? resolveRegionFromProvinceCode(dto.provinceCode);
    } else if (dto.region !== undefined) {
      story.region = dto.region;
    }
    if (dto.seoTitle !== undefined) {
      story.seoTitle = dto.seoTitle.trim() || null;
    }
    if (dto.seoDescription !== undefined) {
      story.seoDescription = dto.seoDescription.trim() || null;
    }
    if (
      (dto.pinOrder !== undefined || dto.isPinned !== undefined) &&
      story.coopId
    ) {
      await this.storiesRepo.applyPinOrder(story, story.coopId, dto);
    }

    // Bước 4: Lưu bài viết, chỉ đồng bộ `story_products` khi danh sách thay đổi và trả response ngay (không gọi lại `findById`)
    const currentProductIds = (story.storyProducts ?? [])
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((sp) => sp.productId);
    const productsChanged =
      uniqueProductIds !== null &&
      (currentProductIds.length !== uniqueProductIds.length ||
        currentProductIds.some((id, idx) => id !== uniqueProductIds[idx]));

    await this.storiesRepo.save(story);
    if (productsChanged && uniqueProductIds) {
      story.storyProducts = await this.storiesRepo.replaceStoryProducts(
        story.id,
        uniqueProductIds,
      );
    }

    return toManageStoryItem(story);
  }
}

