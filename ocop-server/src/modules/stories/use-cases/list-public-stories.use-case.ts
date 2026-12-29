import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListPublicStoriesQueryDto } from '../dto/list-public-stories.query.dto.js';
import type { PublicStorySummary } from '../interfaces/story.interface.js';
import { StoryQueryRepository } from '../repositories/story-query.repository.js';

/**
 * Use-case công khai (GET /api/v1/stories):
 * Lấy danh sách câu chuyện đã xuất bản (PUBLISHED) theo bộ lọc vùng miền, tỉnh, HTX, từ khóa và phân trang.
 */
@Injectable()
export class ListPublicStoriesUseCase {
  constructor(private readonly storyQueryRepo: StoryQueryRepository) {}

  execute(
    query: ListPublicStoriesQueryDto,
  ): Promise<PaginatedResult<PublicStorySummary>> {
    // Ủy quyền trực tiếp sang StoryQueryRepository (đã lọc cứng status = 'PUBLISHED' và sắp xếp bài ghim/mới nhất)
    return this.storyQueryRepo.listPublic(query);
  }
}
