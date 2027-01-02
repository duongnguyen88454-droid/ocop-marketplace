import { ShieldCheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { formatDateTime } from '@/utils'

import type { DisputeDetail, DisputeRoleView } from '../../types/dispute.types'
import {
  ESCROW_STATUS_META,
  formatDisputeVnd as vnd,
} from '../../utils/disputeMeta.util'

interface DisputeOrderSummaryProps {
  item: DisputeDetail
  role: DisputeRoleView
}

// Khối sản phẩm trong đơn con & tóm tắt ký quỹ (ẩn hoa hồng nội bộ HTX với Buyer)
export function DisputeOrderSummary({ item, role }: DisputeOrderSummaryProps) {
  const summary = item.financialSummary
  const escrowMeta = summary ? ESCROW_STATUS_META[summary.escrowStatus] : null
  const showCoopAccounting = role === 'ADMIN' || role === 'SELLER'

  const rows = item.items.map((line) => (
    <li
      key={line.batchId}
      className="flex items-start justify-between gap-3 py-2"
    >
      <div className="min-w-0">
        <p className="font-medium text-foreground">{line.productName}</p>
        <p className="text-xs text-muted-foreground">
          Lô {line.batchCode} · {line.quantity} × {vnd(line.unitPrice)}
        </p>
      </div>
      <span className="shrink-0 font-medium tabular-nums">
        {vnd(line.lineTotal)}
      </span>
    </li>
  ))

  return (
    <section className="space-y-3">
      {escrowMeta && (
        <div
          className={cn(
            'flex items-start gap-2.5 rounded-xl p-3 text-xs',
            escrowMeta.className,
          )}
        >
          <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-semibold">{escrowMeta.label}</p>
            <p className="opacity-90">{escrowMeta.description}</p>
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-1 font-semibold text-foreground">
          Sản phẩm trong đơn con ({item.items.length})
        </h3>
        {rows.length > 0 ? (
          <ul className="divide-y divide-border/70">{rows}</ul>
        ) : (
          <p className="text-muted-foreground">Chưa có thông tin sản phẩm.</p>
        )}
      </div>

      {summary && (
        <div className="space-y-1.5 rounded-xl bg-muted/50 p-3 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Phí vận chuyển</span>
            <span className="tabular-nums">
              {vnd(item.subOrder?.shippingFee ?? 0)}
            </span>
          </div>

          {showCoopAccounting ? (
            <>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Hoa hồng sàn</span>
                <span className="tabular-nums">{vnd(summary.platformFee)}</span>
              </div>
              <div className="flex justify-between gap-2 border-t border-border/60 pt-1.5 font-semibold">
                <span>
                  {summary.escrowStatus === 'FROZEN'
                    ? 'Ký quỹ HTX đang đóng băng'
                    : 'Phần HTX sau phí trước phân xử'}
                </span>
                <span className="text-primary tabular-nums">
                  {vnd(summary.netCoopAmount)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex justify-between gap-2 border-t border-border/60 pt-1.5 font-semibold">
              <span>Tổng thanh toán đơn con</span>
              <span className="text-primary tabular-nums">
                {vnd(summary.grossAmount)}
              </span>
            </div>
          )}
        </div>
      )}

      {item.reviewedAt && (
        <p className="text-xs text-muted-foreground">
          Quản trị viên đã tiếp nhận xem xét lúc{' '}
          {formatDateTime(item.reviewedAt)}
        </p>
      )}
    </section>
  )
}
