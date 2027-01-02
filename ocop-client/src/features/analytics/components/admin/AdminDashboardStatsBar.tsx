// Adapted from shadcn/ui dashboard-01 section-cards (MIT).
import { DashboardStatsBar } from '../shared/DashboardStatsBar'
import { ShoppingBag, Wallet, Users, MousePointerClick } from 'lucide-react'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Filters } from '../../types/adminDashboard.types'
import { money, number } from '../../utils/adminDashboard'
import { ReportBody } from '../shared/ReportPanel'
export function AdminDashboardStatsBar({ filters }: { filters: Filters }) {
  const report = useAdminReport('overview', filters)
  return (
    <ReportBody report={report} height="h-32">
      {({ kpis: k }) => {
        const cards = [
          {
            title: 'Tổng giá trị giao dịch',
            value: money(k.gmv),
            hint: 'Phí sàn ' + money(k.platformFee),
            icon: Wallet,
          },
          {
            title: 'Đơn đã thanh toán',
            value: number(k.paidOrderCount),
            hint: 'Trung bình ' + money(k.avgOrderValue),
            icon: ShoppingBag,
          },
          {
            title: 'Phiên truy cập',
            value: number(k.sessions),
            hint: number(k.uniqueVisitors) + ' khách truy cập',
            icon: Users,
          },
          {
            title: 'Tỷ lệ chuyển đổi',
            value: number(k.sessionConversionRate) + '%',
            hint: number(k.orderCompleteEvents) + ' lượt hoàn tất đặt hàng',
            icon: MousePointerClick,
          },
        ]
        return <DashboardStatsBar items={cards} />
      }}
    </ReportBody>
  )
}
