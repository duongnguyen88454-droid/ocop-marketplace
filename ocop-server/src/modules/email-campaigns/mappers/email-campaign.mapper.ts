import type { Collection } from '../../collections/entities/collection.entity.js';
import {
  computeCollectionStatus,
  toIsoDateString,
} from '../../collections/mappers/collection.mapper.js';
import type { EmailCampaignRecipient } from '../entities/email-campaign-recipient.entity.js';
import type { EmailCampaign } from '../entities/email-campaign.entity.js';
import type {
  AdminEmailCampaignItem,
  EmailCampaignCollectionSummary,
  EmailCampaignRecipientItem,
  EmailCampaignStatsSummary,
} from '../interfaces/email-campaign.interface.js';
import type { EmailCampaignStatsRawRow } from '../interfaces/email-campaigns-repository.interface.js';

// Escape ký tự đặc biệt HTML để đảm bảo an toàn khi chèn nội dung vào email HTML
function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Thay thế biến cá nhân hóa {{fullName}} trong tiêu đề hoặc nội dung lời nhắn
export function applyRecipientPlaceholders(
  template: string,
  recipientName: string,
): string {
  const safeName = recipientName.trim() || 'Quý khách';
  return template.replace(/\{\{\s*fullName\s*\}\}/gi, safeName);
}

// Chuyển đổi thông tin Bộ sưu tập mùa vụ sang cấu trúc tóm tắt đi kèm chiến dịch email
export function toEmailCampaignCollectionSummary(
  collection: Collection,
  approvedCount: number,
  now: Date = new Date(),
): EmailCampaignCollectionSummary {
  return {
    id: collection.id,
    slug: collection.slug,
    title: collection.title,
    seasonTag: collection.seasonTag,
    computedStatus: computeCollectionStatus(collection, now),
    startDate: toIsoDateString(collection.startDate),
    endDate: toIsoDateString(collection.endDate),
    approvedCount,
  };
}

// Ánh xạ Entity EmailCampaign sang định dạng phản hồi API AdminEmailCampaignItem
export function toAdminEmailCampaignItem(
  campaign: EmailCampaign,
  collectionSummary: EmailCampaignCollectionSummary | null,
): AdminEmailCampaignItem {
  return {
    id: campaign.id,
    collectionId: campaign.collectionId,
    collection: collectionSummary,
    createdBy: campaign.createdBy,
    subject: campaign.subject,
    headline: campaign.headline,
    bodyText: campaign.bodyText,
    bannerUrl: campaign.bannerUrl,
    ctaLabel: campaign.ctaLabel,
    ctaUrl: campaign.ctaUrl,
    status: campaign.status,
    scheduledAt: campaign.scheduledAt
      ? toIsoDateString(campaign.scheduledAt)
      : null,
    sentAt: campaign.sentAt ? toIsoDateString(campaign.sentAt) : null,
    cancelReason: campaign.cancelReason,
    totalRecipients: campaign.totalRecipients,
    sentCount: campaign.sentCount,
    failedCount: campaign.failedCount,
    createdAt: toIsoDateString(campaign.createdAt),
    updatedAt: toIsoDateString(campaign.updatedAt),
  };
}

// Ánh xạ dòng raw SQL đếm thống kê trạng thái sang EmailCampaignStatsSummary
export function toEmailCampaignStatsSummary(
  row?: EmailCampaignStatsRawRow,
): EmailCampaignStatsSummary {
  return {
    total: Number(row?.total ?? 0),
    draft: Number(row?.draft ?? 0),
    scheduled: Number(row?.scheduled ?? 0),
    sending: Number(row?.sending ?? 0),
    completed: Number(row?.completed ?? 0),
    cancelled: Number(row?.cancelled ?? 0),
  };
}

// Ánh xạ Entity EmailCampaignRecipient sang định dạng phản hồi API
export function toEmailCampaignRecipientItem(
  recipient: EmailCampaignRecipient,
): EmailCampaignRecipientItem {
  return {
    id: recipient.id,
    campaignId: recipient.campaignId,
    userId: recipient.userId,
    email: recipient.email,
    recipientName: recipient.recipientName,
    status: recipient.status,
    errorMessage: recipient.errorMessage,
    sentAt: recipient.sentAt ? toIsoDateString(recipient.sentAt) : null,
    createdAt: toIsoDateString(recipient.createdAt),
  };
}

/**
 * Tạo nội dung HTML (table-based tương thích Gmail/Outlook) và Plain Text cho 1 email chiến dịch mùa vụ.
 */
export function buildSeasonalCampaignEmailContent(params: {
  campaign: Pick<
    EmailCampaign,
    'subject' | 'headline' | 'bodyText' | 'bannerUrl' | 'ctaLabel' | 'ctaUrl'
  >;
  recipientName: string;
  seasonTag?: string | null;
  isTest?: boolean;
}): { subject: string; html: string; text: string } {
  const { campaign, recipientName, seasonTag, isTest = false } = params;
  const resolvedSubjectBase = applyRecipientPlaceholders(
    campaign.subject,
    recipientName,
  );
  const subject = isTest
    ? `[TEST] ${resolvedSubjectBase}`
    : resolvedSubjectBase;
  const headline = applyRecipientPlaceholders(campaign.headline, recipientName);
  const bodyText = applyRecipientPlaceholders(campaign.bodyText, recipientName);
  const ctaLabel = campaign.ctaLabel.trim() || 'Khám phá Bộ sưu tập ngay';
  const ctaUrl = campaign.ctaUrl.trim();

  const paragraphsHtml = bodyText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((line) =>
      line
        ? `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.65;color:#2f3a32;">${escapeHtml(line)}</p>`
        : '<div style="height:8px;"></div>',
    )
    .join('');

  const seasonBadgeHtml = seasonTag
    ? `<div style="display:inline-block;margin-bottom:12px;padding:4px 12px;border-radius:999px;background-color:#ecfdf3;color:#166534;font-size:12px;font-weight:600;letter-spacing:0.2px;">${escapeHtml(seasonTag)}</div>`
    : '';

  const bannerHtml = campaign.bannerUrl
    ? `<tr>
        <td style="padding:0;">
          <img src="${escapeHtml(campaign.bannerUrl)}" alt="${escapeHtml(headline)}" width="600" style="display:block;width:100%;max-height:280px;object-fit:cover;border:0;" />
        </td>
      </tr>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8f6f1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8f6f1;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e7e2d7;">
          <tr>
            <td style="padding:18px 28px;background-color:#14532d;color:#ffffff;">
              <div style="font-size:17px;font-weight:700;letter-spacing:0.3px;">Sàn Đặc Sản OCOP Việt Nam</div>
              <div style="font-size:12px;color:#d1fae5;margin-top:2px;">Kết nối đặc sản vùng miền chuẩn OCOP trực tiếp từ Hợp tác xã</div>
            </td>
          </tr>
          ${bannerHtml}
          <tr>
            <td style="padding:28px;">
              ${seasonBadgeHtml}
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.35;color:#111827;">${escapeHtml(headline)}</h1>
              ${paragraphsHtml}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px;">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:#15803d;">
                    <a href="${escapeHtml(ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">
                      ${escapeHtml(ctaLabel)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#faf8f4;border-top:1px solid #ece7dc;font-size:12px;line-height:1.6;color:#6b7280;">
              Email giới thiệu đặc sản theo mùa từ Sàn Đặc Sản OCOP Việt Nam.<br />
              Nếu nút bấm không hoạt động, vui lòng truy cập: <a href="${escapeHtml(ctaUrl)}" style="color:#15803d;word-break:break-all;">${escapeHtml(ctaUrl)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    headline,
    '',
    bodyText,
    '',
    `${ctaLabel}: ${ctaUrl}`,
    '',
    '---',
    'Sàn Đặc Sản OCOP Việt Nam',
  ].join('\n');

  return { subject, html, text };
}

