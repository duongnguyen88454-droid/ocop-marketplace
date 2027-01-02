import type {
  CollectionComputedStatus,
  CollectionSeasonTag,
} from '@/features/collections/types/collection.types'

export type EmailCampaignStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'SENDING'
  | 'COMPLETED'
  | 'CANCELLED'

export type EmailCampaignRecipientStatus = 'PENDING' | 'SENT' | 'FAILED'

export type EmailCampaignTabFilter = 'ALL' | EmailCampaignStatus

export interface EmailCampaignCollectionSummary {
  id: string
  slug: string
  title: string
  seasonTag: CollectionSeasonTag
  computedStatus: CollectionComputedStatus
  startDate: string
  endDate: string
  approvedCount: number
}

export interface AdminEmailCampaignItem {
  id: string
  collectionId: string | null
  collection: EmailCampaignCollectionSummary | null
  createdBy: string
  subject: string
  headline: string
  bodyText: string
  bannerUrl: string | null
  ctaLabel: string
  ctaUrl: string
  status: EmailCampaignStatus
  scheduledAt: string | null
  sentAt: string | null
  cancelReason: string | null
  totalRecipients: number
  sentCount: number
  failedCount: number
  createdAt: string
  updatedAt: string
}

export interface EmailCampaignStatsSummary {
  total: number
  draft: number
  scheduled: number
  sending: number
  completed: number
  cancelled: number
}

export interface AdminEmailCampaignListResponse {
  items: AdminEmailCampaignItem[]
  page: number
  limit: number
  total: number
  stats: EmailCampaignStatsSummary
}

export interface ListAdminEmailCampaignsParams {
  status?: EmailCampaignStatus
  search?: string
  collectionId?: string
  page?: number
  limit?: number
}

export interface CreateEmailCampaignPayload {
  collectionId?: string | null
  subject: string
  headline: string
  bodyText: string
  bannerUrl?: string | null
  ctaLabel?: string
  ctaUrl: string
}

export interface UpdateEmailCampaignPayload {
  collectionId?: string | null
  subject?: string
  headline?: string
  bodyText?: string
  bannerUrl?: string | null
  ctaLabel?: string
  ctaUrl?: string
  scheduledAt?: string
}

export interface LaunchEmailCampaignPayload {
  scheduledAt?: string
}

export interface CancelEmailCampaignPayload {
  reason?: string
}

export interface SendTestEmailPayload {
  toEmail: string
}

export interface SendTestEmailResult {
  toEmail: string
  subject: string
  provider: 'gmail' | 'console'
  messageId: string
}

export interface DeletedEmailCampaignResult {
  id: string
  deleted: boolean
}

export interface EmailCampaignRecipientItem {
  id: string
  campaignId: string
  userId: string
  email: string
  recipientName: string
  status: EmailCampaignRecipientStatus
  errorMessage: string | null
  sentAt: string | null
  createdAt: string
}

export interface EmailCampaignRecipientsResponse {
  items: EmailCampaignRecipientItem[]
  page: number
  limit: number
  total: number
}

export interface ListEmailCampaignRecipientsParams {
  status?: EmailCampaignRecipientStatus
  search?: string
  page?: number
  limit?: number
}

export interface EmailCampaignFormValues {
  collectionId: string
  subject: string
  headline: string
  bodyText: string
  bannerUrl: string
  ctaLabel: string
  ctaUrl: string
  scheduledAtLocal: string
}

