import { customizeAxios } from '@/lib/axios'

import type {
  AdminEmailCampaignItem,
  AdminEmailCampaignListResponse,
  CancelEmailCampaignPayload,
  CreateEmailCampaignPayload,
  DeletedEmailCampaignResult,
  EmailCampaignRecipientsResponse,
  LaunchEmailCampaignPayload,
  ListAdminEmailCampaignsParams,
  ListEmailCampaignRecipientsParams,
  SendTestEmailPayload,
  SendTestEmailResult,
  UpdateEmailCampaignPayload,
} from '../types/emailCampaign.types'

// Lấy danh sách phân trang chiến dịch email kèm thống kê trạng thái (Admin)
export async function getAdminEmailCampaigns(
  params: ListAdminEmailCampaignsParams = {},
): Promise<AdminEmailCampaignListResponse> {
  const { data } = await customizeAxios.get<AdminEmailCampaignListResponse>(
    '/admin/email-campaigns',
    { params },
  )
  return data
}

// Xem chi tiết 1 chiến dịch email (Admin)
export async function getAdminEmailCampaignDetail(
  campaignId: string,
): Promise<AdminEmailCampaignItem> {
  const { data } = await customizeAxios.get<AdminEmailCampaignItem>(
    `/admin/email-campaigns/${campaignId}`,
  )
  return data
}

// Tạo chiến dịch email mới ở trạng thái Nháp (DRAFT)
export async function createEmailCampaign(
  payload: CreateEmailCampaignPayload,
): Promise<AdminEmailCampaignItem> {
  const { data } = await customizeAxios.post<AdminEmailCampaignItem>(
    '/admin/email-campaigns',
    payload,
  )
  return data
}

// Cập nhật chiến dịch email (DRAFT hoặc SCHEDULED)
export async function updateEmailCampaign(
  campaignId: string,
  payload: UpdateEmailCampaignPayload,
): Promise<AdminEmailCampaignItem> {
  const { data } = await customizeAxios.patch<AdminEmailCampaignItem>(
    `/admin/email-campaigns/${campaignId}`,
    payload,
  )
  return data
}

// Xóa cứng chiến dịch email đang ở trạng thái Nháp (DRAFT)
export async function deleteEmailCampaign(
  campaignId: string,
): Promise<DeletedEmailCampaignResult> {
  const { data } = await customizeAxios.delete<DeletedEmailCampaignResult>(
    `/admin/email-campaigns/${campaignId}`,
  )
  return data
}

// Gửi 1 email thử nghiệm [TEST] tới địa chỉ nhập tay
export async function sendTestEmailCampaign(
  campaignId: string,
  payload: SendTestEmailPayload,
): Promise<SendTestEmailResult> {
  const { data } = await customizeAxios.post<SendTestEmailResult>(
    `/admin/email-campaigns/${campaignId}/send-test`,
    payload,
  )
  return data
}

// Phát hành chiến dịch: Gửi ngay ({}) hoặc Hẹn giờ ({ scheduledAt })
export async function launchEmailCampaign(
  campaignId: string,
  payload: LaunchEmailCampaignPayload = {},
): Promise<AdminEmailCampaignItem> {
  const { data } = await customizeAxios.post<AdminEmailCampaignItem>(
    `/admin/email-campaigns/${campaignId}/launch`,
    payload,
  )
  return data
}

// Hủy chiến dịch email đang ở trạng thái hẹn giờ (SCHEDULED)
export async function cancelEmailCampaign(
  campaignId: string,
  payload: CancelEmailCampaignPayload = {},
): Promise<AdminEmailCampaignItem> {
  const { data } = await customizeAxios.post<AdminEmailCampaignItem>(
    `/admin/email-campaigns/${campaignId}/cancel`,
    payload,
  )
  return data
}

// Lấy danh sách phân trang kết quả gửi email từng Buyer của 1 chiến dịch
export async function getEmailCampaignRecipients(
  campaignId: string,
  params: ListEmailCampaignRecipientsParams = {},
): Promise<EmailCampaignRecipientsResponse> {
  const { data } = await customizeAxios.get<EmailCampaignRecipientsResponse>(
    `/admin/email-campaigns/${campaignId}/recipients`,
    { params },
  )
  return data
}

