import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useSellerReport } from '../../hooks/seller/useSellerReport'
import { displayDate, money } from '../../utils/adminDashboard'
import { ReportPanel, ReportBody } from '../shared/ReportPanel'
const status: Record<string, string> = {
  HELD: 'Tạm giữ',
  FROZEN: 'Đóng băng',
  RELEASED: 'Đã giải ngân',
  REFUNDED: 'Đã hoàn tiền',
}
export function SellerAlerts({ productId }: { productId?: string }) {
  const report = useSellerReport('alerts-and-batches', { productId })
  const [active, setActive] = useState(0)
  return (
    <ReportPanel
      title="Việc cần xử lý và đối soát"
      hint="Dữ liệu hiện tại của HTX · Bộ lọc sản phẩm chỉ áp dụng cho lô hàng"
    >
      <ReportBody report={report}>
        {({ pendingSlaSubOrders, expiringBatches, openDisputes, recentLedgers }) => {
          const batches = (expired: boolean) =>
            expiringBatches
              .filter((b) => (b.batchAlertStatus === 'EXPIRED') === expired)
              .map((b) => ({
                id: b.batchId,
                name: b.productName + ' · ' + b.batchCode,
                detail: 'Còn ' + b.remainingQty + ' · Hạn ' + displayDate(b.expiryDate),
                urgent: expired,
              }))
          const groups = [
            {
              label: 'Chờ xác nhận',
              url: '/seller/orders',
              rows: pendingSlaSubOrders.map((o) => ({
                id: o.subOrderId,
                name: o.orderCode,
                urgent: o.isOverdue,
                detail:
                  (o.isOverdue ? 'Quá hạn' : 'Hạn xác nhận') +
                  (o.confirmDeadlineAt
                    ? ' · ' + new Date(o.confirmDeadlineAt).toLocaleString('vi-VN')
                    : ''),
              })),
            },
            { label: 'Sắp hết hạn', url: '/seller/batches', rows: batches(false) },
            { label: 'Đã hết hạn', url: '/seller/batches', rows: batches(true) },
            {
              label: 'Khiếu nại',
              url: '/seller/disputes',
              rows: openDisputes.map((d) => ({
                id: d.disputeId,
                name: d.orderCode,
                detail: d.reason,
                urgent: true,
              })),
            },
            {
              label: 'Đối soát',
              url: '/seller/wallet',
              rows: recentLedgers.map((l) => ({
                id: l.ledgerId,
                name: l.orderCode,
                detail: money(l.netCoopAmount) + ' · ' + status[l.escrowStatus],
                urgent: l.escrowStatus === 'FROZEN',
              })),
            },
          ]
          const tabs = groups.map((g, i) => (
            <Button
              key={g.label}
              size="sm"
              variant={active === i ? 'default' : 'outline'}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              {g.label} ({g.rows.length})
            </Button>
          ))
          const group = groups[active]
          const rows = group.rows.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-2 py-3">
              <b>{r.name}</b>
              <span className={r.urgent ? 'text-destructive' : 'text-muted-foreground'}>
                {r.detail}
              </span>
            </li>
          ))
          return (
            <>
              <div className="flex flex-wrap gap-2">{tabs}</div>
              <div className="my-3 h-40 overflow-auto text-sm">
                {rows.length ? (
                  <ul className="divide-y">{rows}</ul>
                ) : (
                  <p className="py-8 text-center text-muted-foreground">
                    Không có mục nào trong nhóm này
                  </p>
                )}
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                Hiển thị tối đa {active === 4 ? 15 : 20} dòng mỗi nhóm
                <Link to={group.url} className="font-medium text-primary hover:underline">
                  Mở trang quản lý →
                </Link>
              </div>
            </>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
