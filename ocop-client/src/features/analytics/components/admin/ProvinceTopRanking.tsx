import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import type { AdminProvinceMetricItem } from '../../types/adminDashboard.types'
import { compact } from '../../utils/adminDashboard'

interface ProvinceTopRankingProps {
  items: AdminProvinceMetricItem[]
  maxValue: number
  isTraffic: boolean
  selectedCode?: string
  onSelect: (code: string) => void
}

// Danh sách Top 6 tỉnh dẫn đầu kèm thanh tiến độ tương đối và click cross-filter
export function ProvinceTopRanking({
  items,
  maxValue,
  isTraffic,
  selectedCode,
  onSelect,
}: ProvinceTopRankingProps) {
  const topRows = [...items]
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)

  const rowButtons = topRows.map((row, idx) => {
    const pct = maxValue > 0 ? Math.round((row.value / maxValue) * 100) : 0
    const isSelected = selectedCode === row.provinceCode

    return (
      <button
        key={row.provinceCode}
        type="button"
        onClick={() => onSelect(row.provinceCode)}
        className={cn(
          'w-full cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors',
          isSelected
            ? 'border-primary bg-primary-light/70'
            : 'border-transparent bg-muted/40 hover:bg-muted/75',
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-foreground">
            {idx + 1}. {getProvinceDisplayName(row.provinceCode)}
          </span>
          <span className="shrink-0 font-semibold text-primary tabular-nums">
            {isTraffic ? compact(row.value) : `${compact(row.value)} ₫`}
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border/80">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
      </button>
    )
  })

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted-foreground">
        Top tỉnh dẫn đầu ({topRows.length})
      </p>
      {topRows.length > 0 ? (
        <div className="space-y-1.5">{rowButtons}</div>
      ) : (
        <p className="rounded-lg bg-muted/40 px-3 py-6 text-center text-xs text-muted-foreground">
          Chưa có tỉnh phát sinh dữ liệu trong kỳ
        </p>
      )}
    </div>
  )
}

