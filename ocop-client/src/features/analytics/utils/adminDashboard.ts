import type { Filters, AdminGranularity, Detail } from '../types/adminDashboard.types'
export const number = (n: number) => n.toLocaleString('vi-VN')
export const money = (n: number) => number(n) + ' ₫'
export const compact = (n: number) =>
  new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(n)
export const displayDate = (s: string) => s.split('-').reverse().join('/')
function shift(day: string, n: number) {
  const date = new Date(day + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + n)
  return date.toISOString().slice(0, 10)
}
export function getTodayVnDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Chuẩn hóa khoảng ngày lọc: không cho vượt quá ngày hiện tại (UTC+7) và luôn đảm bảo from <= to
export function normalizeAnalyticsDateRange(
  from: string,
  to: string,
  changed: 'from' | 'to',
  today = getTodayVnDate(),
): { from: string; to: string } | null {
  if (!ISO_DATE_RE.test(from) || !ISO_DATE_RE.test(to)) return null
  let nextFrom = from > today ? today : from
  let nextTo = to > today ? today : to
  if (changed === 'from' && nextFrom > nextTo) {
    nextTo = nextFrom
  } else if (changed === 'to' && nextTo < nextFrom) {
    nextFrom = nextTo
  }
  return { from: nextFrom, to: nextTo }
}

export function initialFilters(): Filters {
  const to = getTodayVnDate()
  return { from: shift(to, -29), to }
}
export function bucketDetail(day: string, unit: AdminGranularity, filters: Filters): Detail {
  const today = getTodayVnDate()
  const end = new Date(day + 'T00:00:00Z')
  if (unit === 'month') end.setUTCMonth(end.getUTCMonth() + 1, 0)
  if (unit === 'week') end.setUTCDate(end.getUTCDate() + 6)
  const last = end.toISOString().slice(0, 10)
  const maxTo = filters.to > today ? today : filters.to
  const from = day < filters.from ? filters.from : day
  const to = last > maxTo ? maxTo : last
  return {
    type: 'orders',
    title: 'Đơn hàng · ' + displayDate(from) + (from === to ? '' : ' – ' + displayDate(to)),
    from: from > to ? to : from,
    to,
  }
}
