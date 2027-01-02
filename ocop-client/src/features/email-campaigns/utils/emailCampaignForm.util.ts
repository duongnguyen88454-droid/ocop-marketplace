import type { AdminCollectionItem } from '@/features/collections/types/collection.types'
import { isValidEmail } from '@/utils/validation'

import type { EmailCampaignFormValues } from '../types/emailCampaign.types'
import { fromDatetimeLocalToIso, toDatetimeLocalValue } from './emailCampaignMeta'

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

// Kiểm tra các trường bắt buộc và giới hạn độ dài trước khi tạo/cập nhật chiến dịch email
export function validateEmailCampaignForm(
  values: EmailCampaignFormValues,
): string | null {
  const subject = values.subject.trim()
  const headline = values.headline.trim()
  const bodyText = values.bodyText.trim()
  const ctaLabel = values.ctaLabel.trim()

  if (!values.collectionId) {
    return 'Vui lòng chọn Bộ sưu tập dịp lễ & mùa vụ.'
  }
  if (!subject) return 'Vui lòng nhập tiêu đề email.'
  if (subject.length < 3 || subject.length > 200) {
    return 'Tiêu đề email cần từ 3 đến 200 ký tự.'
  }
  if (!headline) return 'Vui lòng nhập tiêu đề lớn trong email.'
  if (headline.length < 3 || headline.length > 200) {
    return 'Tiêu đề lớn trong email cần từ 3 đến 200 ký tự.'
  }
  if (!bodyText) return 'Vui lòng nhập nội dung lời nhắn.'
  if (bodyText.length < 10 || bodyText.length > 5000) {
    return 'Nội dung lời nhắn cần từ 10 đến 5.000 ký tự.'
  }
  if (ctaLabel.length > 80) {
    return 'Nhãn nút hành động tối đa 80 ký tự.'
  }
  if (!values.ctaUrl.trim()) {
    return 'Không xác định được đường dẫn của Bộ sưu tập đã chọn.'
  }
  return null
}

// Kiểm tra thời điểm hẹn gửi phải hợp lệ và lớn hơn thời điểm hiện tại
export function validateScheduledAtLocal(
  scheduledAtLocal: string,
): { iso: string | null; error: string | null } {
  const iso = fromDatetimeLocalToIso(scheduledAtLocal)
  if (!iso) {
    return { iso: null, error: 'Vui lòng chọn ngày giờ hẹn gửi hợp lệ.' }
  }
  if (new Date(iso).getTime() <= Date.now()) {
    return {
      iso: null,
      error: 'Thời điểm hẹn gửi phải lớn hơn thời điểm hiện tại.',
    }
  }
  return { iso, error: null }
}

// Kiểm tra địa chỉ email người nhận khi gửi thử nghiệm
export function validateTestRecipientEmail(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) return 'Vui lòng nhập địa chỉ email người nhận.'
  if (!isValidEmail(trimmed)) {
    return 'Địa chỉ email không đúng định dạng (VD: ten@gmail.com).'
  }
  return null
}
