import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ApprovalStatus, Role } from '../../../common/enums/index.js';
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
  slugifyVietnamese,
  validateStoryMarkdown,
} from '../utils/story-content.util.js';

/**
 * Use-case tạo bài viết mới (POST /api/v1/stories) dùng chung cho HTX & ADMIN.
 */
@Injectable()
export class CreateStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(user: User, dto: CreateStoryDto): Promise<ManageStoryItem> {
    // Bước 1: Xử lý dùng chung cho cả HTX & ADMIN — kiểm tra nội dung Markdown (400 nếu sai chuẩn) và chuẩn hóa đầu vào
    validateStoryMarkdown(dto.content);
    const trimmedTitle = dto.title.trim();
    const productIds = Array.from(new Set(dto.productIds ?? []));

    // Bước 2: Phân nhánh xử lý theo vai trò người tạo (HTX hoặc ADMIN)
    if (user.role === Role.HTX) {
      return this.createAsHtx(user, dto, trimmedTitle, productIds);
    }

    return this.createAsAdmin(user, dto, trimmedTitle, productIds);
  }

  // NHÁNH HTX TẠO BÀI: Tự gán coopId/tỉnh/miền, kiểm tra sở hữu sản phẩm & hạn mức 3 bài chờ duyệt
  private async createAsHtx(
    user: User,
    dto: CreateStoryDto,
    trimmedTitle: string,
    productIds: string[],
  ): Promise<ManageStoryItem> {
    // Bước 1: Xác thực HTX đã được phê duyệt (chưa duyệt hoặc không tồn tại -> 403)
    const coop = await this.storiesRepo.findCooperativeByUserId(user.id);
    if (!coop || coop.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException(
        'Hợp tác xã chưa được phê duyệt để tạo câu chuyện',
      );
    }

    // Bước 2: Đảm bảo tất cả sản phẩm đính kèm đều thuộc chính HTX này (không khớp -> 403)
    if (productIds.length > 0) {
      const owned = await this.storiesRepo.findValidProducts(
        productIds,
        coop.id,
      );
      if (owned.length !== productIds.length) {
        throw new ForbiddenException({
          code: 'PRODUCT_NOT_OWNED',
          message: 'Có sản phẩm không thuộc quyền sở hữu của Hợp tác xã',
        });
      }
    }

    // Bước 3: Nếu HTX chọn "Gửi duyệt ngay", kiểm tra quota tối đa 3 yêu cầu chờ duyệt cùng lúc (vượt hạn mức -> 409)
    const submitForReview = Boolean(dto.submitForReview);
    if (submitForReview) {
      const pendingCount = await this.storiesRepo.countPendingReviewsByCoop(
        coop.id,
      );
      if (pendingCount >= MAX_PENDING_REVIEWS_PER_COOP) {
        throw new ConflictException({
          code: 'PENDING_REVIEW_LIMIT',
          message: `Mỗi Hợp tác xã chỉ được gửi tối đa ${MAX_PENDING_REVIEWS_PER_COOP} yêu cầu chờ duyệt cùng lúc`,
        });
      }
    }

    // Bước 4: Tự sinh slug không dấu duy nhất và suy ra vùng miền từ mã tỉnh của HTX
    const slug = await this.storiesRepo.generateUniqueSlug(trimmedTitle);
    const status: StoryStatus = submitForReview ? 'PENDING' : 'DRAFT';
    const region = resolveRegionFromProvinceCode(coop.provinceCode);

    // Bước 5: Lưu vào `stories` + `story_products` và trả về response chuẩn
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
    await this.storiesRepo.replaceStoryProducts(saved.id, productIds);

    const hydrated = await this.storiesRepo.findById(saved.id);
    return toManageStoryItem(hydrated ?? saved);
  }

  // NHÁNH ADMIN TẠO BÀI BIÊN TẬP CỦA SÀN: coopId = null, cho phép đặt slug riêng & xuất bản ngay
  private async createAsAdmin(
    user: User,
    dto: CreateStoryDto,
    trimmedTitle: string,
    productIds: string[],
  ): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra các sản phẩm gắn kèm có tồn tại trên sàn (thiếu -> 403)
    if (productIds.length > 0) {
      const validProducts = await this.storiesRepo.findValidProducts(productIds);
      if (validProducts.length !== productIds.length) {
        throw new ForbiddenException('Có sản phẩm đính kèm không tồn tại');
      }
    }

    // Bước 2: Xử lý slug — Admin tự nhập thì chuẩn hóa + kiểm tra trùng (409), bỏ trống thì tự sinh
    let slug: string;
    if (dto.slug?.trim()) {
      slug = slugifyVietnamese(dto.slug);
      if (await this.storiesRepo.existsBySlug(slug)) {
        throw new ConflictException('Đường dẫn slug này đã tồn tại');
      }
    } else {
      slug = await this.storiesRepo.generateUniqueSlug(trimmedTitle);
    }

    // Bước 3: Lưu bài viết (mặc định publishNow = true -> PUBLISHED ngay kèm SEO title/description)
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
      reviewedBy: publishNow ? user.id : null,
    });

    const saved = await this.storiesRepo.save(created);
    await this.storiesRepo.replaceStoryProducts(saved.id, productIds);

    const hydrated = await this.storiesRepo.findById(saved.id);
    return toManageStoryItem(hydrated ?? saved);
  }
}
