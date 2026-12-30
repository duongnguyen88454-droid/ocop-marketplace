import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApprovalStatus, Role } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { UpdateStoryDto } from '../dto/update-story.dto.js';
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  MAX_PIN_ORDER,
  type ManageStoryItem,
} from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import {
  resolveRegionFromProvinceCode,
  validateStoryMarkdown,
} from '../utils/story-content.util.js';

/**
 * Use-case chỉnh sửa, gửi duyệt hoặc ghim bài viết (PATCH /api/v1/stories/:storyId) dùng chung cho HTX & ADMIN.
 */
@Injectable()
export class UpdateStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(
    user: User,
    storyId: string,
    dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    // Bước 1: Kiểm tra bài viết tồn tại (không có -> 404) & validate nội dung Markdown nếu có thay đổi (sai chuẩn -> 400)
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    if (dto.content !== undefined) {
      validateStoryMarkdown(dto.content);
    }

    // Bước 2: Phân nhánh xử lý theo vai trò HTX hay ADMIN
    if (user.role === Role.HTX) {
      return this.updateAsHtx(user, story.id, dto);
    }

    return this.updateAsAdmin(story.id, dto);
  }

  // NHÁNH HTX CẬP NHẬT BÀI VIẾT CỦA MÌNH
  private async updateAsHtx(
    user: User,
    storyId: string,
    dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    // Bước 1: Xác thực HTX đã được duyệt và đúng là chủ sở hữu bài viết (sai quyền -> 403)
    const coop = await this.storiesRepo.findCooperativeByUserId(user.id);
    if (!coop || coop.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new ForbiddenException(
        'Hợp tác xã chưa được phê duyệt để chỉnh sửa câu chuyện',
      );
    }

    const story = await this.storiesRepo.findById(storyId);
    if (!story || story.coopId !== coop.id) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa bài viết này');
    }

    // Bước 2: Xử lý ghim theo thứ tự ưu tiên (pinOrder: 1 | 2 | 3 hoặc null để bỏ ghim; bài chưa PUBLISHED -> 409)
    if (dto.pinOrder !== undefined || dto.isPinned !== undefined) {
      await this.applyPinOrder(story, coop.id, dto);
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
      const hydrated = await this.storiesRepo.findById(story.id);
      return toManageStoryItem(hydrated ?? story);
    }

    // Bước 3: Khóa chỉnh sửa khi bài đang ở hàng đợi PENDING (tránh xung đột khi Admin đang duyệt -> 409)
    if (story.status === 'PENDING') {
      throw new ConflictException({
        code: 'STORY_LOCKED_FOR_EDIT',
        message: 'Bài viết đang chờ Admin duyệt, không thể chỉnh sửa lúc này',
      });
    }

    // Bước 4: Kiểm tra quyền sở hữu danh sách sản phẩm gắn kèm mới nếu có truyền lên (không thuộc HTX -> 403)
    if (dto.productIds !== undefined && dto.productIds.length > 0) {
      const uniqueIds = Array.from(new Set(dto.productIds));
      const owned = await this.storiesRepo.findValidProducts(
        uniqueIds,
        coop.id,
      );
      if (owned.length !== uniqueIds.length) {
        throw new ForbiddenException({
          code: 'PRODUCT_NOT_OWNED',
          message: 'Có sản phẩm không thuộc quyền sở hữu của Hợp tác xã',
        });
      }
    }

    // Bước 5: Bài đã PUBLISHED — KHÔNG ghi đè trực tiếp mà lưu bản sửa vào `pendingPayload` để giữ nguyên bài công khai & SEO (vượt quota 3 -> 409)
    if (story.status === 'PUBLISHED') {
      // Chỉ kiểm tra quota 3 yêu cầu nếu bài này chưa có pendingPayload từ trước
      if (!story.pendingPayload) {
        const pendingCount = await this.storiesRepo.countPendingReviewsByCoop(
          coop.id,
          story.id,
        );
        if (pendingCount >= MAX_PENDING_REVIEWS_PER_COOP) {
          throw new ConflictException({
            code: 'PENDING_REVIEW_LIMIT',
            message: `Mỗi Hợp tác xã chỉ được gửi tối đa ${MAX_PENDING_REVIEWS_PER_COOP} yêu cầu chờ duyệt cùng lúc`,
          });
        }
      }

      const currentProductIds = (story.storyProducts ?? []).map(
        (sp) => sp.productId,
      );
      story.pendingPayload = {
        title: dto.title?.trim() ?? story.pendingPayload?.title ?? story.title,
        coverImage:
          dto.coverImage !== undefined
            ? dto.coverImage
            : (story.pendingPayload?.coverImage ?? story.coverImage),
        content:
          dto.content ?? story.pendingPayload?.content ?? story.content,
        productIds:
          dto.productIds !== undefined
            ? Array.from(new Set(dto.productIds))
            : (story.pendingPayload?.productIds ?? currentProductIds),
      };

      await this.storiesRepo.save(story);
      const hydrated = await this.storiesRepo.findById(story.id);
      return toManageStoryItem(hydrated ?? story);
    }

    // Bước 6: Bài ở trạng thái DRAFT hoặc REJECTED — cập nhật trực tiếp nội dung và chuyển sang PENDING nếu bấm Gửi duyệt (vượt quota 3 -> 409)
    if (dto.title !== undefined) story.title = dto.title.trim();
    if (dto.coverImage !== undefined) story.coverImage = dto.coverImage;
    if (dto.content !== undefined) story.content = dto.content;

    if (dto.submitForReview) {
      const pendingCount = await this.storiesRepo.countPendingReviewsByCoop(
        coop.id,
        story.id,
      );
      if (pendingCount >= MAX_PENDING_REVIEWS_PER_COOP) {
        throw new ConflictException({
          code: 'PENDING_REVIEW_LIMIT',
          message: `Mỗi Hợp tác xã chỉ được gửi tối đa ${MAX_PENDING_REVIEWS_PER_COOP} yêu cầu chờ duyệt cùng lúc`,
        });
      }
      story.status = 'PENDING';
      story.rejectReason = null;
    }

    await this.storiesRepo.save(story);
    if (dto.productIds !== undefined) {
      await this.storiesRepo.replaceStoryProducts(story.id, dto.productIds);
    }

    const hydrated = await this.storiesRepo.findById(story.id);
    return toManageStoryItem(hydrated ?? story);
  }

  // NHÁNH ADMIN BIÊN TẬP TRỰC TIẾP BÀI VIẾT (sửa chính tả, ảnh, nội dung, vùng miền, SEO)
  private async updateAsAdmin(
    storyId: string,
    dto: UpdateStoryDto,
  ): Promise<ManageStoryItem> {
    // Bước 1: Tìm bài viết cần cập nhật (không tồn tại -> 404)
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // Bước 2: Kiểm tra danh sách sản phẩm gắn kèm có tồn tại trên sàn (không hợp lệ -> 403)
    if (dto.productIds !== undefined && dto.productIds.length > 0) {
      const uniqueIds = Array.from(new Set(dto.productIds));
      const valid = await this.storiesRepo.findValidProducts(uniqueIds);
      if (valid.length !== uniqueIds.length) {
        throw new ForbiddenException('Có sản phẩm đính kèm không tồn tại');
      }
    }

    // Bước 3: Cập nhật từng trường Admin gửi lên (không đụng slug để bảo toàn SEO)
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
      await this.applyPinOrder(story, story.coopId, dto);
    }

    // Bước 4: Lưu bài viết, đồng bộ lại sản phẩm đính kèm và trả về response chuẩn
    await this.storiesRepo.save(story);
    if (dto.productIds !== undefined) {
      await this.storiesRepo.replaceStoryProducts(story.id, dto.productIds);
    }

    const hydrated = await this.storiesRepo.findById(story.id);
    return toManageStoryItem(hydrated ?? story);
  }

  // Áp dụng vị trí ghim ưu tiên (#1, #2, #3) cho bài PUBLISHED và đồng bộ `isPinned`; nếu slot đã có bài khác của cùng HTX -> tự gỡ bài cũ (bài chưa PUBLISHED -> 409)
  private async applyPinOrder(
    story: { id: string; status: string; isPinned: boolean; pinOrder: number | null },
    coopId: string,
    dto: Pick<UpdateStoryDto, 'pinOrder' | 'isPinned'>,
  ): Promise<void> {
    const wantsUnpin = dto.pinOrder === null || dto.isPinned === false;
    if (wantsUnpin) {
      story.pinOrder = null;
      story.isPinned = false;
      return;
    }

    if (story.status !== 'PUBLISHED') {
      throw new ConflictException(
        'Chỉ có thể ghim câu chuyện đang hiển thị công khai',
      );
    }

    const targetOrder =
      dto.pinOrder ??
      (await this.storiesRepo.findNextAvailablePinOrder(coopId, MAX_PIN_ORDER));

    await this.storiesRepo.clearPinOrderSlot(coopId, targetOrder, story.id);
    story.pinOrder = targetOrder;
    story.isPinned = true;
  }
}