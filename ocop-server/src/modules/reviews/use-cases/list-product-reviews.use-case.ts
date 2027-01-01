import { Injectable } from '@nestjs/common';
import type { ListProductReviewsQueryDto } from '../dto/list-product-reviews.query.dto.js';
import type { ProductReviewsListResponse } from '../interfaces/review.interface.js';
import { ReviewsQueryRepository } from '../repositories/reviews-query.repository.js';

/**
 * Use Case: Xem danh sách đánh giá công khai & thống kê sao của 1 sản phẩm (`GET /api/v1/products/:productId/reviews`).
 */
@Injectable()
export class ListProductReviewsUseCase {
  constructor(
    private readonly reviewsQueryRepository: ReviewsQueryRepository,
  ) {}

  execute(
    productId: string,
    query: ListProductReviewsQueryDto,
  ): Promise<ProductReviewsListResponse> {
    return this.reviewsQueryRepository.listProductReviews(productId, query);
  }
}
