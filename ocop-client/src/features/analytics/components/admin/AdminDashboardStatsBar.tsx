import {
  LandmarkIcon,
  MousePointerClick,
  ShieldAlert,
  ShoppingBag,
  Users,
  Wallet,
} from 'lucide-react'

import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Detail, Filters } from '../../types/adminDashboard.types'
import { money, number } from '../../utils/adminDashboard'
import { DashboardStatsBar } from '../shared/DashboardStatsBar'
import { ReportBody } from '../shared/ReportPanel'

// 6 thẻ KPI tổng quan tài chính, vận hành & traffic (hỗ trợ bấm mở Drawer Drill-down)
export function AdminDashboardStatsBar({
  filters,
  open,
}: {
  filters: Filters
  open: (detail: Detail) => void
}) {
  const report = useAdminReport('overview', filters)

  return (
    <ReportBody report={report} height="h-32">
      {({ kpis: k }) => {
        const cards = [
          {
            title: 'Tổng giá trị giao dịch (GMV)',
            value: money(k.gmv),
            hint: `Phí sàn ${money(k.platformFee)} · Bấm xem đơn`,
            icon: Wallet,
            onClick: () =>
              open({ type: 'orders', title: 'Đơn hàng đóng góp GMV trong kỳ' }),
          },
          {
            title: 'Đơn đã thanh toán',
            value: number(k.paidOrderCount),
            hint: `TB ${money(k.avgOrderValue)} · ${number(k.subOrderCount)} đơn con`,
            icon: ShoppingBag,
            onClick: () =>
              open({ type: 'orders', title: 'Danh sách đơn hàng trong kỳ' }),
          },
          {
            title: 'Ký quỹ Escrow đang giữ',
            value: money(k.escrowHeldAmount),
            hint: `${number(k.pendingPayoutCount)} chờ quyết toán · ${number(k.pendingRefundCount)} chờ hoàn`,
            icon: LandmarkIcon,
            onClick: () =>
              open({ type: 'orders', title: 'Đơn hàng & ký quỹ trong kỳ' }),
          },
          {
            title: 'Phiên truy cập',
            value: number(k.sessions),
            hint: `${number(k.uniqueVisitors)} khách · ${number(k.pageViews)} lượt xem`,
            icon: Users,
          },
          {
            title: 'Tỷ lệ chuyển đổi phiên',
            value: `${number(k.sessionConversionRate)}%`,
            hint: `${number(k.orderCompleteEvents)} lượt hoàn tất đặt hàng`,
            icon: MousePointerClick,
          },
          {
            title: 'Cảnh báo vận hành & rủi ro',
            value: `${number(k.cancelRate)}% hủy`,
            hint: `${number(k.openDisputeCount)} tranh chấp · ${number(k.overdueConfirmCount)} trễ SLA · Bấm xem`,
            icon: ShieldAlert,
            onClick: () =>
              open({
                type: 'security',
                title: 'Chi tiết cảnh báo an toàn vận hành',
              }),
          },
        ]

        return <DashboardStatsBar items={cards} />
      }}
    </ReportBody>
  )
}
