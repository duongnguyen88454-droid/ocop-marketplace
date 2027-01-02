import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

import { ChartContainer } from '@/components/ui/chart'

import type { PaymentHealthDailyItem } from '../../types/adminDashboard.types'
import { displayDate, number } from '../../utils/adminDashboard'

interface PaymentHealthChartProps {
  daily: PaymentHealthDailyItem[]
  totalAttempts: number
  errorRate: number
}

// Biểu đồ Stacked Bar sức khỏe thanh toán theo ngày (Thành công / Thất bại / Hết hạn / Thanh toán dư)
export function PaymentHealthChart({
  daily,
  totalAttempts,
  errorRate,
}: PaymentHealthChartProps) {
  if (daily.length === 0) {
    return (
      <div className="rounded-xl border border-border/70 bg-background/60 p-4 text-center text-xs text-muted-foreground">
        Chưa phát sinh giao dịch thanh toán theo ngày trong khoảng thời gian đã
        chọn.
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border/70 bg-background/60 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Sức khỏe thanh toán theo ngày
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {number(totalAttempts)} lượt thanh toán · Tỷ lệ lỗi{' '}
            {number(errorRate)}%
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-[11px] font-medium">
          <span className="text-primary">● Thành công</span>
          <span className="text-destructive">● Thất bại</span>
          <span className="text-amber-600">● Hết hạn</span>
          <span className="text-sky-700">● Trả dư</span>
        </div>
      </div>

      <ChartContainer
        className="aspect-auto h-48 w-full"
        config={{
          paidCount: { color: '#075313' },
          failedCount: { color: '#BE123C' },
          expiredCount: { color: '#D97706' },
          overpaymentCount: { color: '#0284C7' },
        }}
      >
        <BarChart data={daily}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="bucketDate"
            tickFormatter={(s) => displayDate(s).slice(0, 5)}
            axisLine={false}
            tickLine={false}
            minTickGap={20}
          />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={30} />
          <Tooltip
            content={({ payload }) => {
              const p = payload?.[0]?.payload as
                | PaymentHealthDailyItem
                | undefined
              if (!p) return null
              return (
                <div className="rounded-lg border bg-card p-2.5 text-xs shadow-md">
                  <b>{displayDate(p.bucketDate)}</b>
                  <p className="mt-1">Thành công: {number(p.paidCount)}</p>
                  <p>Thất bại: {number(p.failedCount)}</p>
                  <p>Hết hạn: {number(p.expiredCount)}</p>
                  <p>Trả dư: {number(p.overpaymentCount)}</p>
                </div>
              )
            }}
          />
          <Bar
            dataKey="paidCount"
            stackId="pay"
            fill="var(--color-paidCount)"
            maxBarSize={24}
          />
          <Bar
            dataKey="failedCount"
            stackId="pay"
            fill="var(--color-failedCount)"
            maxBarSize={24}
          />
          <Bar
            dataKey="expiredCount"
            stackId="pay"
            fill="var(--color-expiredCount)"
            maxBarSize={24}
          />
          <Bar
            dataKey="overpaymentCount"
            stackId="pay"
            fill="var(--color-overpaymentCount)"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ChartContainer>
    </div>
  )
}

