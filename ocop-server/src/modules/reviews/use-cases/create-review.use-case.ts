import { Injectable } from '@nestjs/common';
import type { CreateReviewDto } from '../dto/create-review.dto.js';
import type { ReviewResponse } from '../interfaces/review.interface.js';
import { ReviewsCommandRepository } from '../repositories/reviews-command.repository.js';

/**
 * Use Case: Buyer gửi đánh giá sản phẩm sau khi nhận hàng (`POST /api/v1/sub-orders/:subOrderId/reviews`).
 */
@Injectable()
export class CreateReviewUseCase {
  constructor(
    private readonly reviewsCommandRepository: ReviewsCommandRepository,
  ) {}

  execute(
    buyerId: string,
    subOrderId: string,
    dto: CreateReviewDto,
  ): Promise<ReviewResponse> {
    return this.reviewsCommandRepository.createReviewWithLock(
      buyerId,
      subOrderId,
      dto,
    );
  }
}
