import type { AdminCooperativeScatterItem } from '../../types/adminDashboard.types'
import { money, number } from '../../utils/adminDashboard'
import { QUADRANT_META } from '../../utils/analyticsFilterConfig'

interface CooperativeScatterTooltipProps {
  item?: AdminCooperativeScatterItem
}

// Tooltip chi tiết hiệu suất HTX trên biểu đồ Scatter 4 góc phần tư
export function CooperativeScatterTooltip({
  item,
}: CooperativeScatterTooltipProps) {
  if (!item) return null

  return (
    <div className="max-w-64 space-y-1 rounded-xl border bg-card p-3 text-xs shadow-md">
      <p className="font-semibold text-foreground">{item.cooperativeName}</p>
      <p className="text-[11px] font-medium text-primary">
        {QUADRANT_META[item.quadrant].label}
      </p>
      <p>
        Doanh thu: <b>{money(item.revenue)}</b> · {number(item.orderCount)} đơn
      </p>
      <p>
        Đánh giá: <b>{item.avgRating.toFixed(1)}/5</b> (
        {number(item.fiveStarRate)}% 5 sao · {number(item.reviewCount)} lượt)
      </p>
      <p className="text-muted-foreground">
        Đơn sạch: {number(item.cleanOrderRate)}% · Hủy:{' '}
        {number(item.cancelledCount)} · Khiếu nại: {number(item.disputeCount)} ·{' '}
        {number(item.productCount)} SP
      </p>
    </div>
  )
}

