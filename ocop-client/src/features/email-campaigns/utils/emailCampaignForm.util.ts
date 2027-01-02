import type { AdminCollectionItem } from '@/features/collections/types/collection.types'

import type { EmailCampaignFormValues } from '../types/emailCampaign.types'
import { toDatetimeLocalValue } from './emailCampaignMeta'

export const DEFAULT_CAMPAIGN_CTA_LABEL = 'Khám phá Bộ sưu tập ngay'

// Tạo URL mặc định của trang Bộ sưu tập theo origin hiện tại
export function buildCollectionCtaUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'http://localhost:5173'
  return `${origin}/collections/${slug}`
}

// Khởi tạo giá trị mặc định cho form tạo chiến dịch email mới
export function createInitialCampaignValues(): EmailCampaignFormValues {
  return {
    collectionId: '',
    subject: '',
    headline: '',
    bodyText:
      'Xin chào {{fullName}},\n\nMời bạn khám phá những đặc sản OCOP vùng miền chuẩn 3-5 sao vừa lên sóng trong mùa vụ mới trên Sàn OCOP Việt Nam.',
    bannerUrl: '',
    ctaLabel: DEFAULT_CAMPAIGN_CTA_LABEL,
    ctaUrl: '',
    scheduledAtLocal: '',
  }
}

// Tự động điền nội dung, banner và đường dẫn từ Bộ sưu tập dịp lễ & mùa vụ được chọn
export function applyCollectionToFormValues(
  prev: EmailCampaignFormValues,
  collection: AdminCollectionItem,
): EmailCampaignFormValues {
  const futureStartLocal =
    new Date(collection.startDate).getTime() > Date.now()
      ? toDatetimeLocalValue(collection.startDate)
      : ''

  return {
    ...prev,
    collectionId: collection.id,
    subject: `[${collection.seasonTag}] ${collection.title} — Đặc sản OCOP mới lên sóng`,
    headline: collection.title,
    bodyText: `Xin chào {{fullName}},\n\n${collection.description || `Bộ sưu tập ${collection.title} quy tụ các đặc sản OCOP chất lượng từ Hợp tác xã nay đã mở bán.`}\n\nNhấn nút bên dưới để xem ngay các đặc sản nổi bật của mùa vụ này.`,
    bannerUrl: collection.bannerUrl || '',
    ctaLabel: prev.ctaLabel.trim() || DEFAULT_CAMPAIGN_CTA_LABEL,
    ctaUrl: buildCollectionCtaUrl(collection.slug),
    scheduledAtLocal: prev.scheduledAtLocal || futureStartLocal,
  }
}

// Kiểm tra các trường bắt buộc trước khi gửi API tạo/cập nhật chiến dịch
export function validateEmailCampaignForm(
  values: EmailCampaignFormValues,
): string | null {
  if (!values.collectionId) {
    return 'Vui lòng chọn Bộ sưu tập dịp lễ & mùa vụ.'
  }
  if (!values.subject.trim()) return 'Vui lòng nhập tiêu đề email.'
  if (!values.headline.trim()) return 'Vui lòng nhập tiêu đề lớn trong email.'
  if (!values.bodyText.trim()) return 'Vui lòng nhập nội dung lời nhắn.'
  if (!values.ctaUrl.trim()) {
    return 'Không xác định được đường dẫn của Bộ sưu tập đã chọn.'
  }
  return null
}
