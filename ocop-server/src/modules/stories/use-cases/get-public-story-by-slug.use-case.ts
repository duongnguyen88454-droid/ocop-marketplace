import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicStoryDetail } from '../interfaces/story.interface.js';
import { StoryQueryRepository } from '../repositories/story-query.repository.js';

/**
 * Use-case công khai (GET /api/v1/stories/:slug):
 * Lấy chi tiết 1 bài viết đã xuất bản theo đường dẫn SEO (slug) kèm danh sách sản phẩm OCOP gắn kèm đang mở bán.
 */
@Injectable()
export class GetPublicStoryBySlugUseCase {
  constructor(private readonly storyQueryRepo: StoryQueryRepository) {}

  async execute(slug: string): Promise<PublicStoryDetail> {
    // Truy vấn bài viết khớp slug và đang ở trạng thái PUBLISHED (bài DRAFT/PENDING/ARCHIVED sẽ trả null -> 404)
    const story = await this.storyQueryRepo.findPublicDetailBySlug(slug);
    if (!story) {
      throw new NotFoundException('Không tìm thấy câu chuyện');
    }
    return story;
  }
}
