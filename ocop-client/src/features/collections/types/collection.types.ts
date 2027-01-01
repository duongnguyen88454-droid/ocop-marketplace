import type { PublicProductCard } from '@/features/products/types/publicProduct.types'

// Khớp 100% với ocop-server/src/modules/collections/interfaces/collection.interface.ts

export type CollectionSeasonTag = string

export type CollectionComputedStatus =
  | 'DRAFT'
  | 'UPCOMING'
  | 'OPEN'
  | 'SCHEDULED'
  | 'LIVE'
  | 'ENDED'
  | 'DISABLED'

export type CollectionSubmissionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN'

export type CollectionReviewAction = 'APPROVE' | 'REJECT'

// Cấu trúc JSON bố cục Puck Page Builder lưu trong cột `collections.layout_config`
export type CollectionLayoutConfig = Record<string, unknown>

export interface PublicCollectionSummary {
  id: string
  slug: string
  title: string
  description: string | null
  bannerUrl: string | null
  seasonTag: CollectionSeasonTag
  priority: number
  showOnHero: boolean
  startDate: string
  endDate: string
  productCount: number
}

export interface PublicCollectionProductItem extends PublicProductCard {
  productId: string
  sortOrder: number
}

export interface PublicCollectionDetail extends PublicCollectionSummary {
  layoutConfig: CollectionLayoutConfig | null
  products: PublicCollectionProductItem[]
}

export interface AdminCollectionItem extends PublicCollectionSummary {
  registrationStart: string
  registrationDeadline: string
  maxProductsPerCoop: number
  minOcopStar: number | null
  minAvailableStock: number | null
  isActive: boolean
  publishedAt: string | null
  layoutConfig: CollectionLayoutConfig | null
  computedStatus: CollectionComputedStatus
  pendingCount: number
  approvedCount: number
}

export interface DeletedCollectionResult {
  id: string
  deleted: true
}

export interface CollectionSubmissionItem {
  collectionId: string
  productId: string
  productName: string
  thumbnailUrl: string | null
  cooperativeName: string
  provinceCode: string
  ocopStar: number
  availableStock: number
  moq: number
  wholesalePrice: number
  weightKg: number
  description: string
  ocopDecisionNumber: string | null
  ocopCertExpiry: string | null
  ocopCertFileUrl: string | null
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
  isActive?: boolean
  showOnHero?: boolean
}

export interface UpdateCollectionPayload {
  title?: string
  description?: string | null
  bannerUrl?: string | null
  seasonTag?: CollectionSeasonTag
  priority?: number
  registrationStart?: string
  registrationDeadline?: string
  startDate?: string
  endDate?: string
  maxProductsPerCoop?: number
  minOcopStar?: 3 | 4 | 5 | null
  minAvailableStock?: number | null
  isActive?: boolean
  showOnHero?: boolean
}

export interface ListAdminCollectionsParams {
  status?: AdminCollectionTabFilter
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

export interface SaveCollectionLayoutPayload {
  layoutConfig: CollectionLayoutConfig | null
  productIds?: string[]
}

export interface AdminCollectionFormValues {
  title: string
  slug: string
  description: string
  bannerUrl: string
  seasonTag: CollectionSeasonTag
  registrationStart: string
  registrationDeadline: string
  startDate: string
  endDate: string
  maxProductsPerCoop: string
  minOcopStar: string
  minAvailableStock: string
  showOnHero: boolean
}

export type AdminCollectionTabFilter = 'ACTIVE' | CollectionComputedStatus

export interface AdminCollectionsStats {
  total: number
  draft: number
  open: number
  scheduled: number
  live: number
  pendingProducts: number
}

export type AdminCollectionFormErrors = Partial<
  Record<keyof AdminCollectionFormValues, string>
>

export type SellerCollectionTabFilter =
  | 'ACTIVE'
  | 'OPEN'
  | 'UPCOMING'
  | 'SCHEDULED'
  | 'LIVE'
  | 'ENDED'

export type AdminCollectionWorkspaceTab = 'MODERATION' | 'BUILDER'

export type AdminSubmissionStatusTab = CollectionSubmissionStatus

export type AdminSubmissionProductItem = CollectionSubmissionItem

export interface SellerCollectionsStats {
  open: number
  live: number
  myApproved: number
  myPending: number
}

export interface SellerSelectableProduct {
  id: string
  name: string
  thumbnailUrl: string | null
  ocopStar: number
  hasApprovedCertificate: boolean
  ocopExpiryDate: string | null
  availableStock: number
  moq: number
  isActive: boolean
}
