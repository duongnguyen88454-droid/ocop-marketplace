// Khớp 100% schema Review trong ocop-server (review.interface.ts & openapi.yaml)

export type ReviewSortOption = 'newest' | 'high' | 'low'

export interface ProductReview {
  id: string
  subOrderId: string
  productId: string
  buyerId: string
  buyerName: string | null
  rating: number
  comment: string | null
  createdAt: string
  updatedAt: string
}

export interface ProductReviewSummary {
  averageRating: number
  totalReviews: number
  fiveStarCount: number
  fiveStarRate: number
}

export interface ProductReviewsListResponse {
  items: ProductReview[]
  page: number
  total: number
  summary: ProductReviewSummary
}

export interface ListProductReviewsParams {
  sort?: ReviewSortOption
  page?: number
  limit?: number
}

export interface CreateSubOrderReviewPayload {
  productId: string
  rating: number
  comment?: string
}

export interface ReviewableSubOrderProduct {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  batchCode: string
}
