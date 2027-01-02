import type {
  SellerWallet,
  WalletActivity,
  WalletTransaction,
} from '../types/wallet.types'

const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })
const time = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Ho_Chi_Minh',
})
export const walletDay = (date: string) => day.format(new Date(date))
export const walletTime = (date: string) => time.format(new Date(date))

// Lùi từ số dư hiện tại theo ngày Việt Nam, kể cả ngày không có giao dịch.
export function dailyBalances(
  entries: WalletTransaction[],
  days: number,
  wallet: SellerWallet,
  now = new Date(),
) {
  const balance = {
    AVAILABLE: wallet.availableBalance,
    ESCROW: wallet.escrowBalance,
  }
  if (!entries.length && !balance.AVAILABLE && !balance.ESCROW) return []
  const today = Date.parse(day.format(now))
  // API sắp xếp mới nhất trước. Cộng ngược theo ngày để tránh phụ thuộc thứ tự trong cùng một giây.
  let cursor = 0
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(today - i * 86400000).toISOString().slice(0, 10)
    const point = { date, ...balance }
    while (
      cursor < entries.length &&
      walletDay(entries[cursor].createdAt) >= date
    ) {
      const entry = entries[cursor++]
      balance[entry.bucket] -= entry.amount
    }
    return point
  }).reverse()
}

// Ghép đúng hai bút toán giải ngân cùng đơn, cùng thời điểm, ngược dấu.
// Giữ từng bút toán để lọc theo ví và xem số dư sau giao dịch.
export function groupWalletActivity(entries: WalletTransaction[]) {
  const groups: WalletActivity[] = []
  const releases = new Map<string, WalletActivity>()
  for (const entry of entries) {
    const activity = { entry, entries: [entry] }
    if (entry.entryType === 'ESCROW_RELEASE' && entry.subOrderId) {
      const key = [
        entry.subOrderId,
        entry.createdAt,
        Math.abs(entry.amount),
      ].join('/')
      const pair = releases.get(key)
      if (
        pair &&
        pair.entry.bucket !== entry.bucket &&
        pair.entry.amount === -entry.amount
      ) {
        pair.entries.push(entry)
        releases.delete(key)
        continue
      }
      releases.set(key, activity)
    }
    groups.push(activity)
  }
  return groups
}
