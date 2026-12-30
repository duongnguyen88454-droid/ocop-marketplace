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
    // Bước 1: Tìm bài viết theo ID kèm quan hệ HTX & sản phẩm đính kèm (không tồn tại -> 404)
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

    // Bước 2: Nếu là HTX -> xác thực HTX đã duyệt và đúng là chủ sở hữu bài viết (sai quyền -> 403)
    if (user.role === Role.HTX) {
      const coop = await this.storiesRepo.findCooperativeByUserId(user.id);
      if (
        !coop ||
        coop.approvalStatus !== ApprovalStatus.APPROVED ||
        story.coopId !== coop.id
      ) {
        throw new ForbiddenException('Bạn không có quyền xem bài viết này');
      }
    }

    // Bước 3: Ánh xạ sang response chi tiết quản lý (đầy đủ content & pendingPayload)
    return toManageStoryItem(story);
  }
}

