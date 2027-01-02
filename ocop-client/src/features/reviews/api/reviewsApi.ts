import { customizeAxios } from '@/lib/axios'

import type {
  CreateSubOrderReviewPayload,
  ListProductReviewsParams,
  ProductReview,
  ProductReviewsListResponse,
} from '../types/review.types'

// GET /api/v1/products/:productId/reviews — Danh sách đánh giá công khai & thống kê sao của sản phẩm
export async function getProductReviews(
  productId: string,
  params: ListProductReviewsParams = {},
  signal?: AbortSignal,
): Promise<ProductReviewsListResponse> {
  const { data } = await customizeAxios.get<ProductReviewsListResponse>(
    `/products/${productId}/reviews`,
    { params, signal },
  )
  return data
}

// POST /api/v1/sub-orders/:subOrderId/reviews — Buyer gửi đánh giá 1-5 sao sau khi nhận hàng (mỗi SP 1 lần/đơn con)
export async function createSubOrderReview(
  subOrderId: string,
  payload: CreateSubOrderReviewPayload,
): Promise<ProductReview> {
  const { data } = await customizeAxios.post<ProductReview>(
    `/sub-orders/${subOrderId}/reviews`,
    payload,
  )
  return data
}

