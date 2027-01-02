import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer } from '@/components/ui/chart'
import { compact, number, money } from '../../utils/adminDashboard'
import type {
  HtxProductPerformanceItem,
  HtxDestinationProvinceItem,
} from '../../types/sellerDashboard.types'
import { NoData } from '../shared/ReportPanel'
export function RankingChart({
  products,
  destinations,
  selected,
  select,
}: {
  products?: HtxProductPerformanceItem[]
  destinations?: HtxDestinationProvinceItem[]
  selected?: string
  select?: (id: string) => void
}) {
  const data = products
    ? products.map((p) => ({
        id: p.productId,
        name: p.productName,
        value: p.unitsSoldInPeriod,
        detail: money(p.revenueInPeriod),
        fill: selected === p.productId ? '#a6822a' : '#16745b',
      }))
    : (destinations ?? []).map((p) => ({
        id: p.provinceCode,
        name: p.provinceName,
        value: p.revenue,
        detail: number(p.subOrderCount) + ' đơn hàng',
        fill: '#317aad',
      }))
  const rows = data
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)
  if (!rows.length) return <NoData />
  return (
    <ChartContainer config={{}} className="aspect-auto h-72 w-full">
      <BarChart data={rows} layout="vertical" margin={{ right: 16 }}>
        <CartesianGrid horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={compact}
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          interval={0}
          tickFormatter={(s) => (s.length > 16 ? s.slice(0, 15) + '…' : s)}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: 'var(--muted)' }}
          content={({ payload }) => {
            const p = rows.find((r) => r.id === payload?.[0]?.payload.id)
            return p ? (
              <div className="max-w-52 rounded-lg border bg-card p-3 shadow-sm">
                <b>{p.name}</b>
                <p>{products ? number(p.value) + ' đã bán' : money(p.value)}</p>
                <p>{p.detail}</p>
              </div>
            ) : null
          }}
        />
        <Bar
          dataKey="value"
          radius={[0, 6, 6, 0]}
          maxBarSize={24}
          cursor={select ? 'pointer' : 'default'}
          onClick={(_, i) => select?.(rows[i].id)}
        />
      </BarChart>
    </ChartContainer>
  )
}
