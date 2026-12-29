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
    const story = await this.storiesRepo.findById(storyId);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }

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

    return toManageStoryItem(story);
  }
}

