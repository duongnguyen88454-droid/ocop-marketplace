import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

// Khớp 100% với ocop-server/docs/openapi.yaml & modules/collections/interfaces/collection.interface.ts

export type CollectionSeasonTag = 'TET' | 'TRUNG_THU' | 'HE' | 'MUA_VU'

export type CollectionComputedStatus =
  | 'OPEN'
  | 'UPCOMING'
  | 'LIVE'
  | 'ENDED'
  | 'DISABLED'

export type CollectionSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN'

export type CollectionStockStatus = 'AVAILABLE' | 'BELOW_MOQ' | 'OUT_OF_STOCK'

export type CollectionReviewAction = 'APPROVE' | 'REJECT'

export interface PublicCollectionSummary {
  id: string
  slug: string
  title: string
  description: string | null
  bannerUrl: string | null
  seasonTag: CollectionSeasonTag
  priority: number
  startDate: string
  endDate: string
  productCount: number
}

export interface PublicCollectionProductItem extends PublicProductCard {
  productId: string
  sortOrder: number
  stockStatus: CollectionStockStatus
}

export interface PublicCollectionDetail extends PublicCollectionSummary {
  products: PublicCollectionProductItem[]
}

export interface AdminCollectionItem extends PublicCollectionSummary {
  registrationStart: string
  registrationDeadline: string
  maxProductsPerCoop: number
  minOcopStar: number | null
  minAvailableStock: number | null
  isActive: boolean
  computedStatus: CollectionComputedStatus
  pendingCount: number
  approvedCount: number
}

export interface CollectionSubmissionItem {
  collectionId: string
  productId: string
  productName: string
  thumbnailUrl: string | null
  cooperativeName: string
  ocopStar: number
  availableStock: number
  moq: number
  status: CollectionSubmissionStatus
  sortOrder: number
  rejectReason: string | null
  submittedAt: string
}

export interface HtxCollectionItem extends AdminCollectionItem {
  mySubmissions: CollectionSubmissionItem[]
}

export interface ProductCampaignLockInfo {
  collectionId: string
  collectionTitle: string
  status: 'PENDING' | 'APPROVED'
  unlockAt: string
}

export interface CreateCollectionPayload {
  title: string
  slug?: string
  description?: string
  bannerUrl?: string | null
  seasonTag?: CollectionSeasonTag
  priority?: number
  registrationStart: string
  registrationDeadline: string
  startDate: string
  endDate: string
  maxProductsPerCoop?: number
  minOcopStar?: 3 | 4 | 5 | null
  minAvailableStock?: number | null
}

export interface UpdateCollectionPayload {
  title?: string
  description?: string | null
  bannerUrl?: string | null
  priority?: number
  isActive?: boolean
}

export interface ListAdminCollectionsParams {
  status?: CollectionComputedStatus
  page?: number
  limit?: number
}

export interface SubmitCollectionProductsPayload {
  productIds: string[]
}

export interface ReviewCollectionProductPayload {
  action: CollectionReviewAction
  sortOrder?: number
  rejectReason?: string
}

export interface AdminCollectionFormValues {
  title: string
  slug: string
  description: string
  bannerUrl: string
  seasonTag: CollectionSeasonTag
  priority: string
  registrationStart: string
  registrationDeadline: string
  startDate: string
  endDate: string
  maxProductsPerCoop: string
  minOcopStar: string
  minAvailableStock: string
}

