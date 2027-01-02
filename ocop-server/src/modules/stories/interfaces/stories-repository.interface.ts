import type { VietnamRegion } from '../../../common/constants/vietnam-provinces.constant.js';
import type { ManageStoryItem, StoryStatus } from './story.interface.js';

// Dòng dữ liệu thô trả về từ truy vấn SQL sản phẩm đính kèm trong bài viết công khai
export interface AttachedProductRawRow {
  id: string;
  name: string;
  thumbnail_url: string | null;
  coop_id: string;
  cooperative_name: string;
  province_code: string;
  ocop_star: number | null;
  rating_avg: number | string;
  sold_count: number | string;
  is_perishable: boolean;
  weight_kg: number | string;
  min_unit_price: number | string | null;
  moq: number | string | null;
  available_stock: number | string | null;
}

// Dòng dữ liệu thô trả về từ truy vấn SQL 1 lượt cho danh sách quản lý (HTX & ADMIN)
export interface ManageStoryRawRow {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  region: VietnamRegion | null;
  province_code: string | null;
  is_pinned: boolean;
  pin_order: number | null;
  coop_id: string | null;
  cooperative_name: string | null;
  seo_description: string | null;
  seo_title: string | null;
  published_at: Date | string | null;
  status: StoryStatus;
  has_pending_edit: boolean;
  reject_reason: string | null;
  product_ids: string[] | null;
  created_at: Date | string;
  updated_at: Date | string;
  total_count: number | string;
  pending_review_count: number | string | null;
}

// Dòng dữ liệu thô khi lấy danh sách vị trí ghim (`pin_order`) đang được sử dụng của 1 HTX
export interface PinnedOrderRawRow {
  pinOrder: number | string;
}

// Kết quả phân trang kèm số yêu cầu chờ duyệt từ `StoryQueryRepository.listManage`
export interface ListManageStoriesResult {
  items: ManageStoryItem[];
  total: number;
  page: number;
  pendingReviewCount: number | null;
}
