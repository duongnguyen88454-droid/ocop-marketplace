import { useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { ChartContainer } from '@/components/ui/chart'

import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type {
  AdminGranularity,
  AdminTimeSeriesPoint,
  Detail,
  Filters,
} from '../../types/adminDashboard.types'
import { bucketDetail, compact, displayDate } from '../../utils/adminDashboard'
import { PeriodTabs } from '../shared/PeriodTabs'
import { NoData, ReportBody, ReportPanel } from '../shared/ReportPanel'
import { RevenueChartTooltip } from './RevenueChartTooltip'

// Biểu đồ Combo Area + Line 2 trục Y: GMV & Phí sàn (trục trái) + Số đơn hàng (trục phải)
export function RevenueChart({
  filters,
  open,
}: {
  filters: Filters
  open: (d: Detail) => void
}) {
  const [granularity, setUnit] = useState<AdminGranularity>('day')
  const report = useAdminReport('time-series', { ...filters, granularity })

  const action = (
    <PeriodTabs
      value={granularity}
      options={['day', 'week', 'month']}
      onChange={setUnit}
    />
  )

  return (
    <ReportPanel
      title="Xu hướng GMV, phí sàn & số đơn hàng"
      hint="Bấm vào một mốc thời gian để mở Drawer xem chi tiết đơn hàng"
      action={action}
    >
      <ReportBody report={report}>
        {({ series }) =>
          series.length ? (
            <>
              <div className="mb-3 flex flex-wrap gap-4 text-xs font-medium">
                <span className="text-primary">● GMV (VNĐ)</span>
                <span className="text-sky-700">● Phí sàn (VNĐ)</span>
                <span className="text-cta">● Số đơn hàng</span>
              </div>
              <ChartContainer
                className="aspect-auto h-72 w-full"
                config={{
                  gmv: { color: 'var(--primary)' },
                  platformFee: { color: '#0284c7' },
                  orderCount: { color: 'var(--cta)' },
                }}
              >
                <ComposedChart
                  data={series}
                  className="cursor-pointer"
                  onClick={(state) => {
                    const point = series[Number(state.activeIndex ?? -1)]
                    if (point)
                      open(bucketDetail(point.bucketDate, granularity, filters))
                  }}
                >
                  <defs>
                    <linearGradient id="fillGmv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-gmv)" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="var(--color-gmv)" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fillFee" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-platformFee)" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="var(--color-platformFee)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="bucketDate"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={28}
                    tickFormatter={(s) =>
                      granularity === 'month'
                        ? displayDate(s).slice(3)
                        : displayDate(s).slice(0, 5)
                    }
                  />
                  <YAxis yAxisId="money" tickFormatter={compact} axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="orders"
                    orientation="right"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip
                    content={({ payload }) => (
                      <RevenueChartTooltip
                        point={payload?.[0]?.payload as AdminTimeSeriesPoint | undefined}
                      />
                    )}
                  />
                  <Area
                    yAxisId="money"
                    dataKey="gmv"
                    type="monotone"
                    fill="url(#fillGmv)"
                    stroke="var(--color-gmv)"
                    strokeWidth={2}
                    dot={series.length === 1}
                  />
                  <Area
                    yAxisId="money"
                    dataKey="platformFee"
                    type="monotone"
                    fill="url(#fillFee)"
                    stroke="var(--color-platformFee)"
                    strokeWidth={2}
                    dot={series.length === 1}
                  />
                  <Line
                    yAxisId="orders"
                    dataKey="orderCount"
                    type="monotone"
                    stroke="var(--color-orderCount)"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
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
