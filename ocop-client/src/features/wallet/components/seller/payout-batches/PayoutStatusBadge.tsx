import type { PayoutBatch } from '../../../types/wallet.types'
import { payoutLabels } from '../../../utils/walletFormat'

const colors = {
  PAID: 'bg-secondary text-primary',
  PENDING_TRANSFER: 'bg-amber-50 text-amber-800',
  CANCELLED: 'bg-rose-50 text-destructive',
}

export function PayoutStatusBadge({
  status,
}: {
  status: PayoutBatch['status']
}) {
  return (
    <span
      className={
        'inline-flex rounded-md px-2 py-1 text-xs font-medium ' + colors[status]
      }
    >
      {payoutLabels[status]}
    </span>
  )
}
