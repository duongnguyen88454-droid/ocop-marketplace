import { cn } from '@/lib/utils'

import type { DisputeDecision, DisputeStatus } from '../../types/dispute.types'
import { DISPUTE_DECISION_META, DISPUTE_STATUS_META } from '../../utils/disputeMeta.util'

// Nhãn trạng thái khiếu nại ODR dùng chung giữa bảng và dialog chi tiết
export function DisputeStatusBadge({ status }: { status: DisputeStatus }) {
  const meta = DISPUTE_STATUS_META[status]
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

// Nhãn kết quả phân xử của Admin (Giải ngân / Hoàn 100% / Hoàn 1 phần)
export function DisputeDecisionBadge({
  decision,
  short = false,
}: {
  decision: DisputeDecision
  short?: boolean
}) {
  const meta = DISPUTE_DECISION_META[decision]
  return (
    <span
      className={cn(
        'inline-flex rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap',
        meta.className,
      )}
    >
      {short ? meta.shortLabel : meta.label}
    </span>
  )
}
