// Kiểu dữ liệu phản hồi chuẩn cho các API có phân trang
export interface PaginatedResult<T> {
  items: T[]
  page: number
  total: number
}

