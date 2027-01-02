import type {
  CollectionComputedStatus,
  CollectionSeasonTag,
} from '../../collections/interfaces/collection.interface.js';

export type EmailCampaignStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'SENDING'
  | 'COMPLETED'
  | 'CANCELLED';

export type EmailCampaignRecipientStatus = 'PENDING' | 'SENT' | 'FAILED';

export interface EmailCampaignCollectionSummary {
  id: string;
  slug: string;
  title: string;
  seasonTag: CollectionSeasonTag;
  computedStatus: CollectionComputedStatus;
  startDate: string;
  endDate: string;
  approvedCount: number;
}

export interface AdminEmailCampaignItem {
  id: string;
  collectionId: string | null;
  collection: EmailCampaignCollectionSummary | null;
  createdBy: string;
  subject: string;
  headline: string;
  bodyText: string;
  bannerUrl: string | null;
  ctaLabel: string;
  ctaUrl: string;
  status: EmailCampaignStatus;
  scheduledAt: string | null;
  sentAt: string | null;
  cancelReason: string | null;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface EmailCampaignStatsSummary {
  total: number;
  draft: number;
  scheduled: number;
  sending: number;
  completed: number;
  cancelled: number;
}

export interface AdminEmailCampaignListResult {
  items: AdminEmailCampaignItem[];
  page: number;
  limit: number;
  total: number;
  stats: EmailCampaignStatsSummary;
}

export interface EmailCampaignRecipientItem {
  id: string;
  campaignId: string;
  userId: string;
  email: string;
  recipientName: string;
  status: EmailCampaignRecipientStatus;
  errorMessage: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface EmailCampaignRecipientsResult {
  items: EmailCampaignRecipientItem[];
  page: number;
  limit: number;
  total: number;
}

export interface SendTestEmailResult {
  toEmail: string;
  subject: string;
  provider: 'gmail' | 'console';
  messageId: string;
}

export interface DeletedEmailCampaignResult {
  id: string;
  deleted: true;
}

export interface MailMessageInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface MailSendResult {
  provider: 'gmail' | 'console';
  messageId: string;
}
