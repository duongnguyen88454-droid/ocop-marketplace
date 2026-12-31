import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApprovalStatus } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { UpdateStoryDto } from '../dto/update-story.dto.js';
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  type ManageStoryItem,
} from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import { validateStoryMarkdown } from '../utils/story-content.util.js';

/**
 * Use-case chỉnh sửa, gửi duyệt hoặc ghim bài viết dành cho HTX (PATCH /api/v1/stories/:storyId với role HTX):
 * - Chỉ tải `findById` 1 lần duy nhất và kiểm tra quyền sở hữu trực tiếp trên `story.cooperative`
 * - Bài PUBLISHED lưu bản sửa vào `pendingPayload` để bảo toàn nội dung công khai & SEO
 * - Chạy song song kiểm tra sản phẩm + hạn mức 3 bài chờ duyệt bằng `Promise.all`
 */
@Injectable()
export class UpdateHtxStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(
    user: User,
    storyId: string,
    dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra Markdown trước nếu có gửi lên (sai chuẩn -> 400) và tải bài viết 1 lần duy nhất (không có -> 404)
    if (dto.content !== undefined) {
      validateStoryMarkdown(dto.content);
    }

    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // Bước 2: Xác thực quyền sở hữu & trạng thái APPROVED trực tiếp trên `story.cooperative` đã JOIN sẵn (sai quyền -> 403)
    const coop = story.cooperative;
    if (!coop || coop.userId !== user.id) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa bài viết này');
    }
    if (coop.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException(
        'Hợp tác xã chưa được phê duyệt để chỉnh sửa câu chuyện',
      );
    }

    // Bước 3: Xử lý ghim theo thứ tự ưu tiên (#1, #2, #3 hoặc null để bỏ ghim; bài chưa PUBLISHED -> 409)
    if (dto.pinOrder !== undefined || dto.isPinned !== undefined) {
      await this.storiesRepo.applyPinOrder(story, coop.id, dto);
    }

    // Nếu request chỉ gọi để ghim/bỏ ghim mà không sửa nội dung -> lưu và trả về ngay
    const hasContentEdit =
      dto.title !== undefined ||
      dto.coverImage !== undefined ||
      dto.content !== undefined ||
      dto.productIds !== undefined ||
      dto.submitForReview !== undefined;

    if (!hasContentEdit) {
      await this.storiesRepo.save(story);
      return toManageStoryItem(story);
    }

    // Bước 4: Khóa chỉnh sửa khi bài đang ở hàng đợi PENDING (tránh xung đột khi Admin đang duyệt -> 409)
    if (story.status === 'PENDING') {
      throw new ConflictException({
        code: 'STORY_LOCKED_FOR_EDIT',
        message: 'Bài viết đang chờ Admin duyệt, không thể chỉnh sửa lúc này',
      });
    }

    // Bước 5: Chạy song song kiểm tra sản phẩm sở hữu & hạn mức 3 bài chờ duyệt bằng `Promise.all`
    const uniqueProductIds =
      dto.productIds !== undefined ? Array.from(new Set(dto.productIds)) : null;
    const needsQuotaCheck =
      (story.status === 'PUBLISHED' && !story.pendingPayload) ||
      (story.status !== 'PUBLISHED' && Boolean(dto.submitForReview));

    const [ownedProducts, pendingCount] = await Promise.all([
      uniqueProductIds && uniqueProductIds.length > 0
        ? this.storiesRepo.findValidProducts(uniqueProductIds, coop.id)
        : Promise.resolve(null),
      needsQuotaCheck
        ? this.storiesRepo.countPendingReviewsByCoop(coop.id, story.id)
        : Promise.resolve(null),
    ]);

    if (
      uniqueProductIds &&
      ownedProducts &&
      ownedProducts.length !== uniqueProductIds.length
    ) {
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

    const currentProductIds = (story.storyProducts ?? [])
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((sp) => sp.productId);

    // Bước 6: Bài đã PUBLISHED — lưu bản sửa vào `pendingPayload` thay vì ghi đè trực tiếp bài đang công khai
    if (story.status === 'PUBLISHED') {
      story.pendingPayload = {
        title: dto.title?.trim() ?? story.pendingPayload?.title ?? story.title,
        coverImage:
          dto.coverImage !== undefined
            ? dto.coverImage
            : (story.pendingPayload?.coverImage ?? story.coverImage),
        content:
          dto.content ?? story.pendingPayload?.content ?? story.content,
        productIds:
          uniqueProductIds ??
          story.pendingPayload?.productIds ??
          currentProductIds,
      };

      await this.storiesRepo.save(story);
      return toManageStoryItem(story);
    }

    // Bước 7: Bài ở trạng thái DRAFT hoặc REJECTED — cập nhật trực tiếp và chỉ đồng bộ `story_products` nếu danh sách sản phẩm thay đổi
    if (dto.title !== undefined) story.title = dto.title.trim();
    if (dto.coverImage !== undefined) story.coverImage = dto.coverImage;
    if (dto.content !== undefined) story.content = dto.content;

    if (dto.submitForReview) {
      story.status = 'PENDING';
      story.rejectReason = null;
    }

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

