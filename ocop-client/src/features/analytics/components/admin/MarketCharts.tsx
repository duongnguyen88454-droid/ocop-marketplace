import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Scatter,
  ScatterChart,
  ReferenceLine,
  Tooltip,
} from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type { Filters, Detail } from '../../types/adminDashboard.types'
import { compact, money } from '../../utils/adminDashboard'
import { ReportPanel, ReportBody, NoData } from '../shared/ReportPanel'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

export function ProvinceChart({
  filters,
  select,
}: {
  filters: Filters
  select: (code: string) => void
}) {
  const report = useAdminReport('provinces', { ...filters, metric: 'supply' })
  return (
    <ReportPanel
      title="Thị trường cung ứng"
      hint="Top 6 tỉnh theo GMV · Chọn một thanh để lọc theo tỉnh"
    >
      <ReportBody report={report}>
        {({ items }) => {
          const rows = items
            .filter((p) => p.value > 0)
            .sort((a, b) => b.value - a.value)
            .slice(0, 6)
          if (!rows.length) return <NoData />
          return (
            <ChartContainer
              className="aspect-auto h-72 w-full"
              config={{ value: { color: '#16826b' } }}
            >
              <BarChart layout="vertical" data={rows} margin={{ right: 12 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickFormatter={compact} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="provinceCode"
                  width={100}
                  tickFormatter={(v) => getProvinceDisplayName(v, false)}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--muted)' }}
                  content={({ payload }) => {
                    const p = rows.find(
                      (v) => v.provinceCode === payload?.[0]?.payload.provinceCode,
                    )
                    return p ? (
                      <div className="rounded-xl border bg-card p-3 shadow-sm">
                        <b>{p.provinceName}</b>
                        <p>{money(p.value)}</p>
                        <p>
                          {p.orderCount} đơn · {p.secondaryCount} HTX
                        </p>
                      </div>
                    ) : null
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={24}
                  fill="var(--color-value)"
                  cursor="pointer"
                  onClick={(_, i) => select(rows[i].provinceCode)}
                />
              </BarChart>
            </ChartContainer>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}

export function CooperativeChart({
  filters,
  open,
}: {
  filters: Filters
  open: (d: Detail) => void
}) {
  const report = useAdminReport('cooperatives', filters)
  return (
    <ReportPanel
      title="Hiệu quả hợp tác xã"
      hint="Doanh thu và tỷ lệ đánh giá 5 sao · Chọn điểm để xem sản phẩm"
    >
      <ReportBody report={report}>
        {({ items, thresholds }) => {
          if (!items.length) return <NoData />
          return (
            <ChartContainer
              className="aspect-auto h-64 w-full"
              config={{ revenue: { color: '#087c79' } }}
            >
              <ScatterChart margin={{ right: 20, top: 10 }}>
                <CartesianGrid strokeDasharray="3 4" />
                <XAxis
                  dataKey="revenue"
                  type="number"
                  name="Doanh thu"
                  tickFormatter={compact}
                  unit=" ₫"
                />
                <YAxis dataKey="fiveStarRate" type="number" domain={[0, 100]} unit="%" width={44} />
                <ReferenceLine x={thresholds.avgRevenue} stroke="#a6822a" strokeDasharray="4 4" />
                <ReferenceLine
                  y={thresholds.avgFiveStarRate}
                  stroke="#a6822a"
                  strokeDasharray="4 4"
                />
                <Tooltip
                  content={({ payload }) => {
                    const p = items.find((v) => v.coopId === payload?.[0]?.payload.coopId)
                    return p ? (
                      <div className="max-w-56 rounded-lg border bg-card p-3 shadow-sm">
                        <b>{p.cooperativeName}</b>
                        <p>{money(p.revenue)}</p>
                        <p>
                          {p.fiveStarRate}% 5 sao · {p.reviewCount} đánh giá
                        </p>
                      </div>
                    ) : null
                  }}
                />
                <Scatter
                  data={items}
                  fill="var(--color-revenue)"
                  cursor="pointer"
                  onClick={(_, i) =>
                    open({
                      title: items[i].cooperativeName,
                      type: 'products',
                      coopId: items[i].coopId,
                    })
                  }
                />
              </ScatterChart>
            </ChartContainer>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
