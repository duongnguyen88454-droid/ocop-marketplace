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
  phone: string
  address: string
  businessLicenseUrl: string | null
  rejectReason?: string | null
}

export interface AdminCooperativesFilter {
  keyword: string
  status: ApprovalStatus | 'ALL'
}

export interface CooperativeDetailDialogProps {
  cooperative: CoopApplicationDetail | null
  onClose: () => void
  onApprove: (coopId: string) => void
  onReject: (coopId: string, reason: string) => void
}

export interface CooperativeDetailBodyProps {
  cooperative: CoopApplicationDetail
  onApprove: (coopId: string) => void
  onReject: (coopId: string, reason: string) => void
}

export interface CooperativeDetailInfoProps {
  cooperative: CoopApplicationDetail
}

export interface CooperativeLicensePreviewProps {
  cooperativeName: string
  businessLicenseUrl: string | null
}

export interface CooperativeRejectSectionProps {
  isRejected: boolean
  existingRejectReason?: string | null
  isRejecting: boolean
  rejectReason: string
  onRejectReasonChange: (value: string) => void
}

export interface CooperativeDetailActionsProps {
  isRejecting: boolean
  canConfirmReject: boolean
  onStartReject: () => void
  onCancelReject: () => void
  onConfirmReject: () => void
  onApprove: () => void
}

