import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';

export const REVIEW_SORT_OPTIONS = ['newest', 'high', 'low'] as const;
export type ReviewSortOption = (typeof REVIEW_SORT_OPTIONS)[number];

/**
 * DTO lọc và phân trang danh sách đánh giá công khai theo sản phẩm (`GET /api/v1/products/:productId/reviews`).
 */
export class ListProductReviewsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(REVIEW_SORT_OPTIONS, {
    message: 'sort chỉ chấp nhận newest, high hoặc low',
  })
  sort?: ReviewSortOption = 'newest';
}
