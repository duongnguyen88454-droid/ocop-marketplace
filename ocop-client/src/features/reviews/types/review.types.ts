// Kiểu dữ liệu đánh giá sản phẩm OCOP (sẵn sàng nối API sau này)
export interface ProductReviewItem {
  id: string
  author: string
  location: string
  date: string
  /** Thứ tự sắp xếp mới nhất (số càng lớn càng mới) */
  order: number
  rating: number
  title: string
  body: string
  variant: string
  verified: boolean
  topics: string[]
  photo?: string
}

export type ReviewSortOption = 'newest' | 'high' | 'low'
