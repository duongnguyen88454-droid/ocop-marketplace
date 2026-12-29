import type { VietnamRegion } from '@/constants/vietnamProvinces'
import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

export const MAX_STORY_IMAGES = 8
export const MAX_PENDING_REVIEWS_PER_COOP = 3

export type StoryStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'ARCHIVED'

export type StoryReviewAction = 'APPROVE' | 'REJECT' | 'ARCHIVE'

export interface StoryPendingPayload {
  title: string
  coverImage: string | null
  content: string
  productIds: string[]
}

export interface PublicStorySummary {
  id: string
  title: string
  slug: string
  coverImage: string | null
  region: VietnamRegion | null
  provinceCode: string | null
  isPinned: boolean
  pinOrder: number | null
  coopId: string | null
  cooperativeName: string | null
  seoDescription: string | null
  publishedAt: string | null
}

export interface PublicStoryDetail extends PublicStorySummary {
  seoTitle: string | null
  content: string
  products: PublicProductCard[]
}

export interface ManageStoryItem extends PublicStorySummary {
  status: StoryStatus
  hasPendingEdit: boolean
  pendingPayload: StoryPendingPayload | null
  rejectReason: string | null
  seoTitle: string | null
  content: string
  productIds: string[]
  createdAt: string
  updatedAt: string
}

export interface ManageStoriesResponse {
  items: ManageStoryItem[]
  pendingReviewCount: number | null
  maxPendingReviews: number
  page: number
  total: number
}

export interface CreateStoryPayload {
  title: string
  coverImage?: string | null
  content: string
  productIds?: string[]
  submitForReview?: boolean
}

export interface UpdateStoryPayload {
  title?: string
  coverImage?: string | null
  content?: string
  productIds?: string[]
  submitForReview?: boolean
  isPinned?: boolean
  pinOrder?: number | null
}

export interface ReviewStoryPayload {
  action: StoryReviewAction
  slug?: string
  seoTitle?: string
  seoDescription?: string
  rejectReason?: string
}

export interface StorySelectableProduct {
  id: string
  name: string
  thumbnailUrl: string | null
  minUnitPrice: number
  ocopStar: number
}

