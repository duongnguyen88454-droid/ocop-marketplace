import type { ApprovalStatus } from '@/utils'

export type { ApprovalStatus }

export interface CoopApplicationSummary {
  coopId: string
  cooperativeName: string
  approvalStatus: ApprovalStatus
  createdAt: string
}

export interface CoopApplicationDetail extends CoopApplicationSummary {
  userId: string
  provinceCode: string
  fullName: string
  email: string
  phone: string | null
  address: string
  businessLicenseUrl: string | null
  rejectReason?: string | null
}

export interface AdminCooperativesFilter {
  keyword: string
  status: ApprovalStatus | 'ALL'
}

export interface CooperativeDetailDialogProps {
  open: boolean
  isLoading: boolean
  isSubmitting: boolean
  cooperative: CoopApplicationDetail | null
  onClose: () => void
  onApprove: (coopId: string) => void
  onReject: (coopId: string, reason: string) => void
}

export interface CooperativeDetailBodyProps {
  cooperative: CoopApplicationDetail
  isSubmitting: boolean
  onApprove: (coopId: string) => void
  onReject: (coopId: string, reason: string) => void
}

export interface CooperativeDetailInfoProps {
  cooperative: CoopApplicationDetail
}

export type OcopStarRating = '3' | '4' | '5'

export interface OcopCertificateSummary {
  id: string
  productName: string
  cooperativeName: string
  starRating: OcopStarRating
  status: ApprovalStatus
  createdAt: string
}

export interface OcopCertificateProductImage {
  id: string
  imageUrl: string
  sortOrder: number
}

export interface OcopCertificateWholesaleTier {
  minQuantity: number
  unitPrice: number
}

export interface OcopCertificateDetail extends OcopCertificateSummary {
  productId: string
  coopId: string
  productDescription?: string
  productWeightKg?: number
  productIsPerishable?: boolean
  productImages?: OcopCertificateProductImage[]
  productTiers?: OcopCertificateWholesaleTier[]
  decisionNumber: string
  issueDate: string
  expiryDate: string
  rejectReason?: string | null
  certFileUrl: string
  reviewedByName?: string | null
  reviewedAt?: string | null
}

export interface AdminCertificatesFilter {
  keyword: string
  status: ApprovalStatus | 'ALL'
  starRating: OcopStarRating | 'ALL'
}

export interface CertificateDetailDialogProps {
  open: boolean
  isLoading: boolean
  isSubmitting: boolean
  certificate: OcopCertificateDetail | null
  onClose: () => void
  onApprove: (certificateId: string) => void
  onReject: (certificateId: string, reason: string) => void
}

export interface CertificateDetailBodyProps {
  certificate: OcopCertificateDetail
  isSubmitting: boolean
  onApprove: (certificateId: string) => void
  onReject: (certificateId: string, reason: string) => void
}

export interface CertificateDetailInfoProps {
  certificate: OcopCertificateDetail
}

export interface ResubmitCooperativePayload {
  fullName: string
  phone: string
  cooperativeName: string
  provinceCode: string
  address: string
  destLat: number
  destLng: number
  businessLicenseUrl: string
}
