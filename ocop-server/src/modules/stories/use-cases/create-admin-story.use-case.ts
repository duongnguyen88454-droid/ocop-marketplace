import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import type { CreateStoryDto } from '../dto/create-story.dto.js';
import type { ManageStoryItem } from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import {
  resolveRegionFromProvinceCode,
  slugifyVietnamese,
  validateStoryMarkdown,
} from '../utils/story-content.util.js';

/**
 * Use-case tạo bài biên tập của sàn dành cho ADMIN (POST /api/v1/stories với role ADMIN):
 * `coopId = null`, cho phép đặt slug riêng, thẻ SEO và xuất bản công khai ngay lập tức.
 */
@Injectable()
export class CreateAdminStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(admin: User, dto: CreateStoryDto): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra nội dung Markdown hợp lệ (sai chuẩn -> 400) và chuẩn hóa đầu vào
    validateStoryMarkdown(dto.content);
    const trimmedTitle = dto.title.trim();
    const productIds = Array.from(new Set(dto.productIds ?? []));
    const customSlug = dto.slug?.trim() ? slugifyVietnamese(dto.slug) : null;

    // Bước 2: Chạy song song kiểm tra sản phẩm đính kèm và xử lý/kiểm tra trùng slug bằng `Promise.all`
    const [validProducts, slugResult] = await Promise.all([
      productIds.length > 0
        ? this.storiesRepo.findValidProducts(productIds)
        : Promise.resolve(null),
      customSlug
        ? this.storiesRepo.existsBySlug(customSlug)
        : this.storiesRepo.generateUniqueSlug(trimmedTitle),
    ]);

    if (validProducts && validProducts.length !== productIds.length) {
      throw new ForbiddenException('Có sản phẩm đính kèm không tồn tại');
    }

    if (customSlug && slugResult === true) {
      throw new ConflictException('Đường dẫn slug này đã tồn tại');
    }

    const slug = customSlug ?? (slugResult as string);

    // Bước 3: Lưu bài viết (mặc định `publishNow = true` -> PUBLISHED ngay kèm thẻ SEO) và chèn trực tiếp `story_products`
    const publishNow = dto.publishNow ?? true;
    const provinceCode = dto.provinceCode ?? null;
    const region = dto.region ?? resolveRegionFromProvinceCode(provinceCode);

    const created = this.storiesRepo.create({
      coopId: null,
      title: trimmedTitle,
      slug,
      coverImage: dto.coverImage ?? null,
      region,
      provinceCode,
      content: dto.content,
      pendingPayload: null,
      status: publishNow ? 'PUBLISHED' : 'DRAFT',
      isPinned: false,
      pinOrder: null,
      seoTitle: dto.seoTitle?.trim() || null,
      seoDescription: dto.seoDescription?.trim() || null,
      rejectReason: null,
      publishedAt: publishNow ? new Date() : null,
      reviewedBy: publishNow ? admin.id : null,
    });

    const saved = await this.storiesRepo.save(created);
    const savedProducts = await this.storiesRepo.insertStoryProducts(
      saved.id,
      productIds,
    );

    // Bước 4: Gắn danh sách sản phẩm đã lưu trong RAM để trả response ngay (không gọi lại `findById`)
    saved.cooperative = null;
    saved.storyProducts = savedProducts;
    return toManageStoryItem(saved);
  }
}

