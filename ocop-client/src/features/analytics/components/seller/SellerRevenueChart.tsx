import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { PeriodTabs } from '../shared/PeriodTabs'
import { useSellerReport } from '../../hooks/seller/useSellerReport'
import { compact, money, displayDate } from '../../utils/adminDashboard'
import type { AnalyticsGranularity, SellerFilters } from '../../types/sellerDashboard.types'
import { ReportPanel, ReportBody, NoData } from '../shared/ReportPanel'
export function SellerRevenueChart({ filters }: { filters: SellerFilters }) {
  const [granularity, set] = useState<AnalyticsGranularity>('day')
  const report = useSellerReport('time-series', { ...filters, granularity })
  const action = <PeriodTabs value={granularity} options={['day', 'week']} onChange={set} />
  return (
    <ReportPanel
      title="Doanh thu và phí sàn"
      hint="Đơn vị đồng · Theo kỳ phát sinh đơn hàng"
      action={action}
    >
      <ReportBody report={report}>
        {({ series }) =>
          series.length ? (
            <>
              <div className="mb-3 flex gap-4 text-xs">
                <span className="text-primary">● Doanh thu thuần</span>
                <span className="text-sky-700">● Phí sàn</span>
              </div>
              <ChartContainer
                config={{
                  netRevenue: { color: 'var(--primary)' },
                  platformFee: { color: '#0284c7' },
                }}
                className="aspect-auto h-64 w-full"
              >
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="sellerRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="bucketDate"
                    tickFormatter={(v) => displayDate(v).slice(0, 5)}
                    minTickGap={20}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis tickFormatter={compact} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ label }) => {
                      const p = series.find((s) => s.bucketDate === label)
                      return p ? (
                        <div className="rounded-lg border bg-card p-3 shadow-sm">
                          <b>{displayDate(p.bucketDate)}</b>
                          <p>Doanh thu thuần · {money(p.netRevenue)}</p>
                          <p>Phí sàn · {money(p.platformFee)}</p>
                          <p>
                            {p.subOrderCount} đơn · {p.cancelledCount} đã hủy
                          </p>
                        </div>
                      ) : null
                    }}
                  />
                  <Area
                    dataKey="netRevenue"
                    type="monotone"
                    fill="url(#sellerRevenue)"
                    stroke="var(--color-netRevenue)"
                    strokeWidth={2}
                    dot={series.length === 1}
                  />
                  <Area
                    dataKey="platformFee"
                    type="monotone"
                    fill="none"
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
