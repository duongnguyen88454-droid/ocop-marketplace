import type { AdminTimeSeriesPoint } from '../../types/adminDashboard.types'
import { displayDate, money, number } from '../../utils/adminDashboard'

interface RevenueChartTooltipProps {
  point?: AdminTimeSeriesPoint
}

// Tooltip hiển thị chi tiết GMV, phí sàn, số đơn và giá trị trung bình tại 1 mốc thời gian
export function RevenueChartTooltip({ point }: RevenueChartTooltipProps) {
  if (!point) return null

  return (
    <div className="rounded-lg border bg-card p-3 text-xs shadow-md">
      <b>{displayDate(point.bucketDate)}</b>
      <p className="mt-1">GMV · {money(point.gmv)}</p>
      <p>Phí sàn · {money(point.platformFee)}</p>
      <p>
        {number(point.orderCount)} đơn đã thanh toán ·{' '}
        {number(point.cancelledCount)} đơn con hủy
      </p>
      <p className="text-muted-foreground">
        TB/đơn: {money(point.avgOrderValue)}
      </p>
    </div>
  )
}

