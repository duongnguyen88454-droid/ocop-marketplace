import { cn } from '@/lib/utils'

import type { RefundStatus } from '../../../types/refund.types'
import { REFUND_STATUS_META } from '../../../utils/refundMeta.util'

// Nhãn trạng thái phiếu hoàn tiền dùng chung trong bảng và dialog Admin
export function RefundStatusBadge({ status }: { status: RefundStatus }) {
  const meta = REFUND_STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  )
}

