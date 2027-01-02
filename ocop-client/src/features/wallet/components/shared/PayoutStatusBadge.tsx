import type { PayoutBatch } from '../../types/wallet.types'
import { payoutLabels } from '../../utils/walletFormat'

const STATUS_CLASSES: Record<PayoutBatch['status'], string> = {
  PAID: 'bg-secondary text-primary',
  PENDING_TRANSFER: 'bg-amber-50 text-amber-800',
  CANCELLED: 'bg-rose-50 text-destructive',
}

// Nhãn trạng thái lệnh chi trả tuần dùng chung cho cả Seller và Admin
export function PayoutStatusBadge({
  status,
}: {
  status: PayoutBatch['status']
}) {
  return (
    <span
      className={
        'inline-flex rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ' +
        STATUS_CLASSES[status]
      }
    >
      {payoutLabels[status]}
    </span>
  )
}
