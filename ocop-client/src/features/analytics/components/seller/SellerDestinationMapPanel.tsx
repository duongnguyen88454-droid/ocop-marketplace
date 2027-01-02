import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { ChoroplethProvinceDatum } from '../../types/adminDashboard.types'
import type { HtxDestinationProvinceItem } from '../../types/sellerDashboard.types'
import { compact, money, number } from '../../utils/adminDashboard'
import { VietnamChoroplethMap } from '../shared/VietnamChoroplethMap'

// Bản đồ Choropleth 34 tỉnh V2 (trái) kết hợp Top 6 tỉnh nhận hàng (phải) dành cho Seller HTX
export function SellerDestinationMapPanel({
  destinations,
}: {
  destinations: HtxDestinationProvinceItem[]
}) {
  const maxValue = destinations.reduce(
    (max, item) => (item.revenue > max ? item.revenue : max),
    0,
  )

  const mapItems: ChoroplethProvinceDatum[] = destinations.map((item) => ({
    provinceCode: item.provinceCode,
    provinceName: item.provinceName,
    value: item.revenue,
    subtitle: `${number(item.subOrderCount)} đơn hàng`,
  }))

  const topRows = [...destinations]
    .filter((item) => item.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6)

  const rowNodes = topRows.map((row, idx) => {
    const pct = maxValue > 0 ? Math.round((row.revenue / maxValue) * 100) : 0
    return (
      <div
        key={row.provinceCode}
        className="rounded-lg bg-muted/40 px-2.5 py-2 text-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium text-foreground">
            {idx + 1}. {getProvinceDisplayName(row.provinceCode)}
          </span>
          <span className="shrink-0 font-semibold text-cta tabular-nums">
            {compact(row.revenue)} ₫
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
          <span>{number(row.subOrderCount)} đơn hàng</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border/80">
          <div
            className="h-full rounded-full bg-cta transition-all"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
      </div>
    )
  })

  return (
    <div className="grid grid-cols-1 items-center gap-4 @min-[28rem]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <VietnamChoroplethMap
        items={mapItems}
        maxValue={maxValue}
        formatValue={money}
        palette="amber"
        compact
      />

      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">
          Top tỉnh tiêu thụ ({topRows.length})
        </p>
        {topRows.length > 0 ? (
          <div className="space-y-1.5">{rowNodes}</div>
        ) : (
          <p className="rounded-lg bg-muted/40 px-3 py-6 text-center text-xs text-muted-foreground">
            Chưa phát sinh tỉnh nhận hàng trong kỳ
          </p>
        )}
      </div>
    </div>
  )
}
