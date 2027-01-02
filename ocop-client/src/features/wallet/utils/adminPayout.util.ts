import type { SkippedPayoutCoopItem } from '../types/wallet.types'

export const SKIPPED_PAYOUT_REASON_LABELS: Record<
  SkippedPayoutCoopItem['reason'],
  string
> = {
  MISSING_BANK_ACCOUNT: 'Chưa khai báo STK ngân hàng pháp nhân',
  PENDING_BATCH_EXISTS: 'Đã có lệnh chi trả đang chờ chuyển khoản',
}

export const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

// Tính khoảng 7 ngày gần nhất theo YYYY-MM-DD (giờ local) để điền sẵn form chốt kỳ
export function getDefaultPayoutPeriod(): {
  periodStart: string
  periodEnd: string
} {
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - 6)

  const formatYmd = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return {
    periodStart: formatYmd(start),
    periodEnd: formatYmd(end),
  }
}

