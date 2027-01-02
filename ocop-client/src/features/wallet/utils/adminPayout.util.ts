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

export function getTodayPayoutDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
}

// Kiểm tra khoảng kỳ đối soát: không vượt quá ngày hiện tại (UTC+7) và periodStart <= periodEnd
export function validatePayoutPeriod(
  periodStart: string,
  periodEnd: string,
  today = getTodayPayoutDate(),
): string | null {
  if ((periodStart && periodStart > today) || (periodEnd && periodEnd > today)) {
    return 'Không được chọn ngày vượt quá ngày hiện tại.'
  }
  if (periodStart && periodEnd && periodStart > periodEnd) {
    return 'Ngày bắt đầu kỳ phải nhỏ hơn hoặc bằng ngày kết thúc.'
  }
  return null
}

// Tính khoảng 7 ngày gần nhất theo YYYY-MM-DD (giờ Việt Nam UTC+7) để điền sẵn form chốt kỳ
export function getDefaultPayoutPeriod(): {
  periodStart: string
  periodEnd: string
} {
  const periodEnd = getTodayPayoutDate()
  const start = new Date(`${periodEnd}T00:00:00Z`)
  start.setUTCDate(start.getUTCDate() - 6)

  return {
    periodStart: start.toISOString().slice(0, 10),
    periodEnd,
  }
}

