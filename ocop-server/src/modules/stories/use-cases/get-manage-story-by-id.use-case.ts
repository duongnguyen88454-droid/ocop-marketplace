import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApprovalStatus, Role } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { ManageStoryItem } from '../interfaces/story.interface.js';
import { toManageStoryItem } from '../mappers/story.mapper.js';
import { StoriesRepository } from '../repositories/stories.repository.js';

/**
 * Use-case lấy chi tiết đầy đủ 1 bài viết (gồm `content` Markdown & `pendingPayload`) cho trang Sửa/Duyệt bài:
 * GET /api/v1/stories/manage/:storyId
 */
@Injectable()
export class GetManageStoryByIdUseCase {
  constructor(private readonly storiesRepo: StoriesRepository) {}

  async execute(user: User, storyId: string): Promise<ManageStoryItem> {
    // Bước 1: Tìm bài viết theo ID kèm quan hệ `cooperative` & `storyProducts` trong 1 lượt SQL (không tồn tại -> 404)
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // Bước 2: Nếu là HTX -> xác thực trực tiếp trên `story.cooperative` đã JOIN sẵn (tránh query thừa lên Neon -> 403)
    if (
      user.role === Role.HTX &&
      (!story.cooperative ||
        story.cooperative.userId !== user.id ||
        story.cooperative.approvalStatus !== ApprovalStatus.APPROVED)
    ) {
      throw new ForbiddenException('Bạn không có quyền xem bài viết này');
    }

    // Bước 3: Ánh xạ sang response chi tiết quản lý (đầy đủ content & pendingPayload)
    return toManageStoryItem(story);
  }
}
