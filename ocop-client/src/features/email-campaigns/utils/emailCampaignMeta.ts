import type {
  EmailCampaignRecipientStatus,
  EmailCampaignStatus,
} from '../types/emailCampaign.types'

export const EMAIL_CAMPAIGN_STATUS_META: Record<
  EmailCampaignStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  DRAFT: {
    label: 'Bản nháp',
    dotClass: 'bg-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700',
  },
  SCHEDULED: {
    label: 'Đã hẹn giờ',
    dotClass: 'bg-sky-500',
    badgeClass: 'bg-sky-50 text-sky-700',
  },
  SENDING: {
    label: 'Đang gửi',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-50 text-amber-700',
  },
  COMPLETED: {
    label: 'Hoàn tất',
    dotClass: 'bg-primary',
    badgeClass: 'bg-primary/12 text-primary',
  },
  CANCELLED: {
    label: 'Đã hủy',
    dotClass: 'bg-destructive',
    badgeClass: 'bg-destructive/10 text-destructive',
  },
}

export const EMAIL_RECIPIENT_STATUS_META: Record<
  EmailCampaignRecipientStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: 'Chờ gửi',
    badgeClass: 'bg-amber-50 text-amber-700',
  },
  SENT: {
    label: 'Đã gửi',
    badgeClass: 'bg-primary/12 text-primary',
  },
  FAILED: {
    label: 'Gửi lỗi',
    badgeClass: 'bg-destructive/10 text-destructive',
  },
}

// Định dạng thời gian ngắn tiếng Việt (dd/MM/yyyy HH:mm)
export function formatDateTimeVn(iso?: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

// Chuyển đổi ISO string sang định dạng chuẩn của input datetime-local (YYYY-MM-DDTHH:mm)
export function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// Chuyển đổi giá trị input datetime-local sang chuỗi ISO 8601 gửi lên BE
export function fromDatetimeLocalToIso(localValue: string): string | null {
  if (!localValue.trim()) return null
  const date = new Date(localValue)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

// Thay thế biến {{fullName}} để hiển thị đẹp trong khung Live Preview
export function previewPersonalizeText(
  text: string,
  sampleName = 'Nguyễn Văn A',
): string {
  return text.replace(/\{\{\s*fullName\s*\}\}/gi, sampleName)
}

