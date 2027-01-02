import type {
  EmailCampaignRecipientStatus,
  EmailCampaignStatus,
} from './email-campaign.interface.js';

export interface ListAdminEmailCampaignsParams {
  status?: EmailCampaignStatus;
  search?: string;
  collectionId?: string;
  page: number;
  limit: number;
}

export interface ListEmailCampaignRecipientsParams {
  campaignId: string;
  status?: EmailCampaignRecipientStatus;
  search?: string;
  page: number;
  limit: number;
}

export interface CreateEmailCampaignInput {
  collectionId: string | null;
  createdBy: string;
  subject: string;
  headline: string;
  bodyText: string;
  bannerUrl: string | null;
  ctaLabel: string;
  ctaUrl: string;
}

export interface UpdateEmailCampaignInput {
  collectionId?: string | null;
  subject?: string;
  headline?: string;
  bodyText?: string;
  bannerUrl?: string | null;
  ctaLabel?: string;
  ctaUrl?: string;
  scheduledAt?: Date | null;
}

export interface EmailCampaignStatsRawRow {
  total: string;
  draft: string;
  scheduled: string;
  sending: string;
  completed: string;
  cancelled: string;
}

export interface EligibleBuyerRawRow {
  id: string;
  email: string;
  full_name: string;
}

export interface CollectionApprovedCountRawRow {
  collection_id: string;
  approved_count: string;
}

