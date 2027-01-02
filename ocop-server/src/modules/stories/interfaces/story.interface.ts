import type { VietnamRegion } from '../../../common/constants/vietnam-provinces.constant.js';
import type { PublicProductCard } from '../../products/interfaces/public-product.interface.js';

// Số lượng ảnh tối đa được chèn trong nội dung Markdown của 1 câu chuyện
export const MAX_STORY_IMAGES = 8;
// Hạn mức tối đa yêu cầu chờ Admin duyệt cùng lúc cho mỗi Hợp tác xã
export const MAX_PENDING_REVIEWS_PER_COOP = 3;
// Số lượng sản phẩm OCOP tối đa được đính kèm vào 1 câu chuyện
export const MAX_STORY_PRODUCTS = 12;
// Số lượng vị trí ghim ưu tiên tối đa trên trang cửa hàng của mỗi HTX (#1..#3)
export const MAX_PIN_ORDER = 3;

export const STORY_STATUSES = [
  'DRAFT',
  'PENDING',
  'PUBLISHED',
  'REJECTED',
  'ARCHIVED',
] as const;

export type StoryStatus = (typeof STORY_STATUSES)[number];

export const STORY_REVIEW_ACTIONS = ['APPROVE', 'REJECT', 'ARCHIVE'] as const;

export type StoryReviewAction = (typeof STORY_REVIEW_ACTIONS)[number];

export interface StoryPendingPayload {
  title: string;
  coverImage: string | null;
  content: string;
  productIds: string[];
}

export interface PublicStorySummary {
  id: string;
  title: string;
  slug: string;
  coverImage: string | null;
  region: VietnamRegion | null;
  provinceCode: string | null;
  isPinned: boolean;
  pinOrder: number | null;
  coopId: string | null;
  cooperativeName: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
}

export interface PublicStoryDetail extends PublicStorySummary {
  seoTitle: string | null;
  content: string;
  products: PublicProductCard[];
}

export interface ManageStoryItem extends PublicStorySummary {
  status: StoryStatus;
  hasPendingEdit: boolean;
  pendingPayload: StoryPendingPayload | null;
  rejectReason: string | null;
  seoTitle: string | null;
  content: string;
  productIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ManageStoriesResponse {
  items: ManageStoryItem[];
  pendingReviewCount: number | null;
  maxPendingReviews: number;
  page: number;
  total: number;
}

