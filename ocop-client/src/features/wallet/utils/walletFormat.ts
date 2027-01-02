import type { PayoutBatch, WalletTransaction } from '../types/wallet.types'

export const bucketLabels = {
  AVAILABLE: 'Khả dụng',
  ESCROW: 'Tạm giữ',
} satisfies Record<WalletTransaction['bucket'], string>
export const entryLabels = {
  ESCROW_CREDIT: 'Nhận tiền đơn hàng',
  ESCROW_RELEASE: 'Giải ngân',
  ESCROW_REFUND_DEDUCT: 'Khấu trừ ký quỹ để hoàn tiền',
  PAYOUT_HOLD: 'Chuyển tiền đối soát',
  PAYOUT_REVERSAL: 'Hoàn tiền đối soát',
} satisfies Record<WalletTransaction['entryType'], string>
export const payoutLabels = {
  PAID: 'Đã chuyển tiền',
  PENDING_TRANSFER: 'Chờ chuyển tiền',
  CANCELLED: 'Đã hủy',
} satisfies Record<PayoutBatch['status'], string>

const currency = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
})
export const formatMoney = (amount: number) => currency.format(amount)
export const maskAccount = (account?: string | null) =>
  account ? '•••• ' + account.slice(-4) : 'Chưa thiết lập'
