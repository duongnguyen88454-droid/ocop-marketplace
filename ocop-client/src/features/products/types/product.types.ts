import type { ProductCampaignLockInfo } from '@/features/collections/types/collection.types'

export type ProductCertificateStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED'

export type OcopStarRating = '3' | '4' | '5'

export interface WholesaleTierItem {
  minQuantity: number
  unitPrice: number
}

export interface ProductImageItem {
  id: string
  imageUrl: string
  sortOrder: number
}

export interface HtxProductSummary {
  id: string
  name: string
  thumbnailUrl?: string | null
  ocopStar: number | null
  ratingAvg: number
  soldCount: number
  isActive: boolean
  latestCertificateStatus: ProductCertificateStatus | null
  tiers: WholesaleTierItem[]
  createdAt: string
}

export interface HtxProductLatestCertificate {
  id: string
  starRating: OcopStarRating
  decisionNumber: string
  issueDate: string
  expiryDate: string
  certFileUrl: string
  status: ProductCertificateStatus
  rejectReason: string | null
}

export interface HtxProductDetail {
  id: string
  coopId: string
  name: string
  description: string
  images: ProductImageItem[]
  isPerishable: boolean
  weightKg: number
  ocopStar: number | null
  ratingAvg: number
  soldCount: number
  isActive: boolean
  tiers: WholesaleTierItem[]
  latestCertificate: HtxProductLatestCertificate | null
  campaignLock?: ProductCampaignLockInfo | null
}

export interface SubmitOcopCertificatePayload {
  starRating: OcopStarRating
  decisionNumber: string
  issueDate: string
  expiryDate: string
  certFileUrl: string
}

export interface CreateHtxProductPayload {
  name: string
  description: string
  images: string[]
  isPerishable: boolean
  weightKg: number
  tiers: WholesaleTierItem[]
  certificate: SubmitOcopCertificatePayload
}

export type ResubmitHtxProductPayload = CreateHtxProductPayload

export interface UpdateHtxProductPayload {
  name?: string
  description?: string
  images?: string[]
  isPerishable?: boolean
  weightKg?: number
  isActive?: boolean
  tiers?: WholesaleTierItem[]
}

export interface ListHtxProductsParams {
  keyword?: string
  isActive?: boolean
  certificateStatus?: ProductCertificateStatus
  page: number
  limit: number
}

export interface SellerProductsFilter {
  keyword: string
  isActive: 'ALL' | 'true' | 'false'
  certificateStatus: ProductCertificateStatus | 'ALL'
}

