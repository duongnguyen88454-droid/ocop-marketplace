import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import type { ReviewStoryDto } from '../dto/review-story.dto.js';
import type { ManageStoryItem } from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import { slugifyVietnamese } from '../utils/story-content.util.js';

/**
 * Use-case kiểm duyệt dành riêng cho ADMIN (PATCH /api/v1/stories/:storyId/review):
 * Xử lý 3 hành động: REJECT (yêu cầu sửa), ARCHIVE (lưu trữ/ẩn) và APPROVE (duyệt xuất bản + tối ưu SEO).
 */
@Injectable()
export class ReviewStoryUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(
    admin: User,
    storyId: string,
    dto: ReviewStoryDto,
  ): Promise<ManageStoryItem> {
    // 1. Tìm bài viết cần kiểm duyệt (404 nếu không tồn tại)
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // 2. HÀNH ĐỘNG REJECT (Yêu cầu HTX chỉnh sửa lại)
    if (dto.action === 'REJECT') {
      // Bắt buộc có lý do góp ý cụ thể để HTX biết cần sửa gì
      const reason = dto.rejectReason?.trim();
      if (!reason) {
        throw new BadRequestException(
          'Vui lòng nhập lý do từ chối khi yêu cầu chỉnh sửa',
        );
      }

      // Nếu đang từ chối bản chỉnh sửa của bài đã PUBLISHED -> chỉ hủy pendingPayload, giữ bài cũ hiển thị bình thường
      if (story.status === 'PUBLISHED' && story.pendingPayload) {
        story.pendingPayload = null;
      } else {
        story.status = 'REJECTED';
      }
      story.rejectReason = reason;
      story.reviewedBy = admin.id;

      await this.storiesRepo.save(story);
      const hydrated = await this.storiesRepo.findById(story.id);
      return toManageStoryItem(hydrated ?? story);
    }

    // 3. HÀNH ĐỘNG ARCHIVE (Lưu trữ / Gỡ khỏi trang công khai & sitemap.xml)
    if (dto.action === 'ARCHIVE') {
      story.status = 'ARCHIVED';
      story.isPinned = false;
      story.pinOrder = null;
      story.pendingPayload = null;
      story.reviewedBy = admin.id;

      await this.storiesRepo.save(story);
      const hydrated = await this.storiesRepo.findById(story.id);
      return toManageStoryItem(hydrated ?? story);
    }

    // 4. HÀNH ĐỘNG APPROVE (Phê duyệt & Xuất bản công khai)
    // 4a. Tối ưu slug: CHỈ cho phép đổi khi bài chưa từng xuất bản (`!story.publishedAt`) để không làm gãy link SEO
    if (!story.publishedAt && dto.slug?.trim()) {
      const nextSlug = slugifyVietnamese(dto.slug);
      if (await this.storiesRepo.existsBySlug(nextSlug, story.id)) {
        throw new ConflictException('Đường dẫn slug này đã tồn tại');
      }
      story.slug = nextSlug;
    }

    // 4b. Nếu bài có bản sửa `pendingPayload`: áp toàn bộ nội dung mới đè lên bài live (giữ nguyên slug cũ)
    let nextProductIds: string[] | null = null;
    if (story.pendingPayload) {
      story.title = story.pendingPayload.title;
      story.coverImage = story.pendingPayload.coverImage;
      story.content = story.pendingPayload.content;
      nextProductIds = story.pendingPayload.productIds;
      story.pendingPayload = null;
    }

    // 4c. Cập nhật thẻ SEO Title / SEO Description do Admin biên tập
    if (dto.seoTitle !== undefined) {
      story.seoTitle = dto.seoTitle.trim() || null;
    }
    if (dto.seoDescription !== undefined) {
      story.seoDescription = dto.seoDescription.trim() || null;
    }

    // 4d. Chuyển sang PUBLISHED, xóa rejectReason cũ, chốt publishedAt lần đầu và ghi nhận Admin duyệt
    story.status = 'PUBLISHED';
    story.rejectReason = null;
    story.publishedAt = story.publishedAt ?? new Date();
    story.reviewedBy = admin.id;

    await this.storiesRepo.save(story);
    // Nếu duyệt bản sửa có thay đổi sản phẩm gắn kèm -> đồng bộ lại bảng trung gian `story_products`
    if (nextProductIds !== null) {
      await this.storiesRepo.replaceStoryProducts(story.id, nextProductIds);
    }

    const hydrated = await this.storiesRepo.findById(story.id);
    return toManageStoryItem(hydrated ?? story);
  }
}
