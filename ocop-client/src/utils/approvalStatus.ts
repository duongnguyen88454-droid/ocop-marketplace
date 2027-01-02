export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
}

export const APPROVAL_STATUS_BADGE_MAP: Record<
  ApprovalStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' }
> = {
  PENDING: { label: 'Chờ duyệt', variant: 'secondary' },
  APPROVED: { label: 'Đã duyệt', variant: 'default' },
  REJECTED: { label: 'Từ chối', variant: 'destructive' },
}

