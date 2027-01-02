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
export function initialFilters(): Filters {
  const to = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
  return { from: shift(to, -29), to }
}
export function bucketDetail(day: string, unit: AdminGranularity, filters: Filters): Detail {
  const end = new Date(day + 'T00:00:00Z')
  if (unit === 'month') end.setUTCMonth(end.getUTCMonth() + 1, 0)
  if (unit === 'week') end.setUTCDate(end.getUTCDate() + 6)
  const last = end.toISOString().slice(0, 10)
  const from = day < filters.from ? filters.from : day
  const to = last > filters.to ? filters.to : last
  return {
    type: 'orders',
    title: 'Đơn hàng · ' + displayDate(from) + (from === to ? '' : ' – ' + displayDate(to)),
    from,
    to,
  }
}
