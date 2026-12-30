import { ForbiddenException, Injectable } from '@nestjs/common';
import { ApprovalStatus, Role } from '../../../common/enums/index.js';
import type { User } from '../../users/entities/user.entity.js';
import type { ListManageStoriesQueryDto } from '../dto/list-manage-stories.query.dto.js';
import {
  MAX_PENDING_REVIEWS_PER_COOP,
  type ManageStoriesResponse,
} from '../interfaces/story.interface.js';
import { StoriesRepository } from '../repositories/stories.repository.js';
import { StoryQueryRepository } from '../repositories/story-query.repository.js';

/**
 * Use-case quản lý (GET /api/v1/stories/manage) dùng chung cho HTX & ADMIN, tự phân nhánh theo vai trò trong JWT.
 */
@Injectable()
export class ListManageStoriesUseCase {
  constructor(
    private readonly storiesRepo: StoriesRepository,
    private readonly storyQueryRepo: StoryQueryRepository,
  ) {}

  async execute(
    user: User,
    query: ListManageStoriesQueryDto,
  ): Promise<ManageStoriesResponse> {
    // Bước 1: NHÁNH HTX (SELLER) — xác thực HTX đã duyệt (chưa duyệt -> 403), truy vấn bài của chính HTX + đếm hạn mức chờ duyệt (x/3) trong 1 lượt SQL
    if (user.role === Role.HTX) {
      const coop = await this.storiesRepo.findCooperativeByUserId(user.id);
      if (!coop || coop.approvalStatus !== ApprovalStatus.APPROVED) {
        throw new ForbiddenException(
          'Hợp tác xã chưa được phê duyệt để quản lý câu chuyện',
        );
      }

      const result = await this.storyQueryRepo.listManage(query, coop.id);

      return {
        items: result.items,
        total: result.total,
        page: result.page,
        pendingReviewCount: result.pendingReviewCount ?? 0,
        maxPendingReviews: MAX_PENDING_REVIEWS_PER_COOP,
      };
    }

    // Bước 2: NHÁNH ADMIN — xem bài viết của tất cả HTX trên sàn (không áp dụng hạn mức pendingReviewCount)
    const result = await this.storyQueryRepo.listManage(query);
    return {
      items: result.items,
      total: result.total,
      page: result.page,
      pendingReviewCount: null,
      maxPendingReviews: MAX_PENDING_REVIEWS_PER_COOP,
    };
  }
}
