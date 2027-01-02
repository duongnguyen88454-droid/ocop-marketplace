import { DashboardStatsBar } from '../shared/DashboardStatsBar'
import { Wallet, ShoppingBag, Users, TrendingUp } from 'lucide-react'
import type { HtxAnalyticsOverviewResponse } from '../../types/sellerDashboard.types'
import { money, number } from '../../utils/adminDashboard'
export function SellerDashboardStatsBar({ k }: { k: HtxAnalyticsOverviewResponse['kpis'] }) {
  const cards = [
    {
      title: 'Doanh thu thuần',
      value: money(k.netRevenue),
      hint: 'Phí sàn ' + money(k.platformFee),
      icon: TrendingUp,
    },
    {
      title: 'Đơn hàng',
      value: number(k.subOrderCount),
      hint:
        number(k.paidSubOrderCount) + ' đã thanh toán · ' + number(k.cancelledCount) + ' đã hủy',
      icon: ShoppingBag,
    },
    {
      title: 'Ví khả dụng · toàn HTX',
      value: money(k.walletBalance),
      hint: 'Tạm giữ ' + money(k.escrowBalance),
      icon: Wallet,
    },
    {
      title: 'Lượt xem sản phẩm',
      value: number(k.productViews),
      hint: number(k.uniqueVisitors) + ' khách · ' + number(k.sessions) + ' phiên',
      icon: Users,
    },
  ]
  return <DashboardStatsBar items={cards} />
}
