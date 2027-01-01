import type { Review } from '../entities/review.entity.js';
import type { ReviewResponse } from '../interfaces/review.interface.js';

/**
 * Ánh xạ Entity `Review` sang `ReviewResponse` (lấy tên người mua / công ty B2B, ẩn thông tin nhạy cảm).
 */
export function mapReviewToResponse(review: Review): ReviewResponse {
  return {
    id: review.id,
    subOrderId: review.subOrderId,
    productId: review.productId,
    buyerId: review.buyerId,
    buyerName: review.buyer?.fullName ?? null,
    rating: review.rating,
    comment: review.comment ?? null,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}
