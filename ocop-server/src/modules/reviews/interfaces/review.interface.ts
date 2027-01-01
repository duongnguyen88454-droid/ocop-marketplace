export interface ReviewResponse {
  id: string;
  subOrderId: string;
  productId: string;
  buyerId: string;
  buyerName: string | null;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductReviewSummary {
  averageRating: number;
  totalReviews: number;
  fiveStarCount: number;
  fiveStarRate: number;
}

export interface ProductReviewsListResponse {
  items: ReviewResponse[];
  page: number;
  total: number;
  summary: ProductReviewSummary;
}
