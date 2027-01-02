// Adapted from shadcn/ui dashboard-01 chart-area-interactive (MIT).
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { PeriodTabs } from '../shared/PeriodTabs'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Filters, Detail, AdminGranularity } from '../../types/adminDashboard.types'
import { compact, money, number, bucketDetail, displayDate } from '../../utils/adminDashboard'
import { ReportBody, ReportPanel, NoData } from '../shared/ReportPanel'
import { useState } from 'react'
export function RevenueChart({ filters, open }: { filters: Filters; open: (d: Detail) => void }) {
  const [granularity, setUnit] = useState<AdminGranularity>('day')
  const report = useAdminReport('time-series', { ...filters, granularity })
  const action = (
    <PeriodTabs value={granularity} options={['day', 'week', 'month']} onChange={setUnit} />
  )
  return (
    <ReportPanel
      title="Giá trị giao dịch & phí sàn"
      hint="Chọn một điểm để xem đơn hàng trong kỳ"
      action={action}
    >
      <ReportBody report={report}>
        {({ series }) =>
          series.length ? (
            <>
              <div className="mb-3 flex gap-4 text-xs font-medium">
                <span className="text-primary">● GMV</span>
                <span className="text-sky-700">● Phí sàn</span>
              </div>
              <ChartContainer
                className="aspect-auto h-64 w-full"
                config={{ gmv: { color: 'var(--primary)' }, platformFee: { color: '#0284c7' } }}
              >
                <AreaChart
                  data={series}
                  className="cursor-pointer"
                  onClick={(state) => {
                    const point = series[Number(state.activeIndex ?? -1)]
                    if (point) open(bucketDetail(point.bucketDate, granularity, filters))
                  }}
                >
                  <defs>
                    <linearGradient id="fillGmv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-gmv)" stopOpacity={0.36} />
                      <stop offset="95%" stopColor="var(--color-gmv)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillFee" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-platformFee)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--color-platformFee)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />

                  <XAxis
                    dataKey="bucketDate"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={32}
                    tickFormatter={(s) =>
                      granularity === 'month' ? displayDate(s).slice(3) : displayDate(s).slice(0, 5)
                    }
                  />
                  <YAxis tickFormatter={compact} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ payload }) => {
                      const p = series.find(
                        (v) => v.bucketDate === payload?.[0]?.payload.bucketDate,
                      )
                      return p ? (
                        <div className="rounded-lg border bg-card p-3 text-xs shadow-md">
                          <b>{displayDate(p.bucketDate)}</b>
                          <p>GMV · {money(p.gmv)}</p>
                          <p>Phí sàn · {money(p.platformFee)}</p>
                          <p>
                            {number(p.orderCount)} đơn đã thanh toán · {p.cancelledCount} đơn con
                            hủy
                          </p>
                        </div>
                      ) : null
                    }}
                  />
                  <Area
                    dataKey="gmv"
                    type="monotone"
                    fill="url(#fillGmv)"
                    stroke="var(--color-gmv)"
                    strokeWidth={2}
                    dot={series.length === 1}
                  />
                  <Area
                    dataKey="platformFee"
                    type="monotone"
                    fill="url(#fillFee)"
                    stroke="var(--color-platformFee)"
                    strokeWidth={2}
                    dot={series.length === 1}
                  />
                </AreaChart>
              </ChartContainer>
            </>
          ) : (
            <NoData />
          )
        }
      </ReportBody>
    </ReportPanel>
  )
}
