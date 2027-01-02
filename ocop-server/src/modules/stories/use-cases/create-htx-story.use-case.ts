import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { CreateStoryDto } from '../dto/create-story.dto.js';
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  type ManageStoryItem,
  type StoryStatus,
} from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import {
  resolveRegionFromProvinceCode,
  validateStoryMarkdown,
} from '../utils/story-content.util.js';

/**
 * Use-case tạo bài viết mới dành cho HTX (POST /api/v1/stories với role HTX):
 * Tự gán `coopId`/tỉnh/miền, kiểm tra sản phẩm sở hữu + hạn mức 3 bài chờ duyệt + sinh slug duy nhất song song bằng `Promise.all`.
 */
@Injectable()
export class CreateHtxStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(user: User, dto: CreateStoryDto): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra nội dung Markdown hợp lệ (sai chuẩn -> 400) và chuẩn hóa đầu vào
    validateStoryMarkdown(dto.content);
    const trimmedTitle = dto.title.trim();
    const productIds = Array.from(new Set(dto.productIds ?? []));
    const submitForReview = Boolean(dto.submitForReview);

    // Bước 2: Xác thực HTX đã được phê duyệt (chưa duyệt hoặc không tồn tại -> 403)
    const coop = await this.storiesRepo.findCooperativeByUserId(user.id);
    if (!coop || coop.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException(
        'Hợp tác xã chưa được phê duyệt để tạo câu chuyện',
      );
    }

    // Bước 3: Chạy song song 3 truy vấn độc lập bằng `Promise.all` (kiểm tra sản phẩm, đếm quota chờ duyệt, sinh slug duy nhất)
    const [ownedProducts, pendingCount, slug] = await Promise.all([
      productIds.length > 0
        ? this.storiesRepo.findValidProducts(productIds, coop.id)
        : Promise.resolve(null),
      submitForReview
        ? this.storiesRepo.countPendingReviewsByCoop(coop.id)
        : Promise.resolve(null),
      this.storiesRepo.generateUniqueSlug(trimmedTitle),
    ]);

    if (ownedProducts && ownedProducts.length !== productIds.length) {
      throw new ForbiddenException({
        code: 'PRODUCT_NOT_OWNED',
        message: 'Có sản phẩm không thuộc quyền sở hữu của Hợp tác xã',
      });
    }

    if (pendingCount !== null && pendingCount >= MAX_PENDING_REVIEWS_PER_COOP) {
      throw new ConflictException({
        code: 'PENDING_REVIEW_LIMIT',
        message: `Mỗi Hợp tác xã chỉ được gửi tối đa ${MAX_PENDING_REVIEWS_PER_COOP} yêu cầu chờ duyệt cùng lúc`,
      });
    }

    // Bước 4: Lưu bài viết mới vào `stories` và chèn trực tiếp `story_products` (không chạy DELETE thừa)
    const status: StoryStatus = submitForReview ? 'PENDING' : 'DRAFT';
    const region = resolveRegionFromProvinceCode(coop.provinceCode);

    const created = this.storiesRepo.create({
      coopId: coop.id,
      title: trimmedTitle,
      slug,
      coverImage: dto.coverImage ?? null,
      region,
      provinceCode: coop.provinceCode,
      content: dto.content,
      pendingPayload: null,
      status,
      isPinned: false,
      pinOrder: null,
      seoTitle: null,
      seoDescription: null,
      rejectReason: null,
      publishedAt: null,
      reviewedBy: null,
    });

    const saved = await this.storiesRepo.save(created);
    const savedProducts = await this.storiesRepo.insertStoryProducts(
      saved.id,
      productIds,
    );

    // Bước 5: Gắn quan hệ đã có sẵn trong RAM để trả response ngay (không gọi lại `findById`)
    saved.cooperative = coop;
    saved.storyProducts = savedProducts;
    return toManageStoryItem(saved);
  }
}

