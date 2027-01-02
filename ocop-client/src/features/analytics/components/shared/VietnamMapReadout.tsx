import type {
  ChoroplethPalette,
  ChoroplethProvinceDatum,
} from '../../types/adminDashboard.types'
import { CHOROPLETH_PALETTE_RAMPS } from '../../utils/choroplethColors'

interface VietnamMapTooltipProps {
  name: string
  datum?: ChoroplethProvinceDatum
  formatValue: (value: number) => string
  x: number
  y: number
  flipLeft: boolean
  flipBelow: boolean
}

// Hộp thông tin nổi theo con trỏ chuột khi di chuột vào từng tỉnh trên bản đồ Choropleth
export function VietnamMapTooltip({
  name,
  datum,
  formatValue,
  x,
  y,
  flipLeft,
  flipBelow,
}: VietnamMapTooltipProps) {
  return (
    <div
      role="tooltip"
      style={{
        left: x,
        top: y,
        transform: `translate(${flipLeft ? 'calc(-100% - 12px)' : '12px'}, ${
          flipBelow ? '12px' : 'calc(-100% - 12px)'
        })`,
      }}
      className="pointer-events-none absolute z-20 w-max max-w-52 rounded-xl border border-border bg-card/98 px-3 py-2 text-xs shadow-md"
    >
      <p className="font-semibold text-foreground">{name}</p>
      <p className="mt-0.5 font-bold text-primary tabular-nums">
        {formatValue(datum?.value ?? 0)}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {datum?.subtitle || 'Chưa phát sinh dữ liệu'}
      </p>
    </div>
  )
}

interface VietnamMapLegendProps {
  palette: ChoroplethPalette
  maxValue: number
  formatValue: (value: number) => string
}

// Thanh chú thích thang đậm nhạt màu Choropleth từ 0 đến maxValue
export function VietnamMapLegend({
  palette,
  maxValue,
  formatValue,
}: VietnamMapLegendProps) {
  const swatches = CHOROPLETH_PALETTE_RAMPS[palette].map((color) => (
    <span
      key={color}
      className="h-2.5 flex-1 first:rounded-l-full last:rounded-r-full"
      style={{ backgroundColor: color }}
    />
  ))

  return (
    <div className="flex w-full max-w-xs items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
      <span>0</span>
      <div className="flex flex-1 gap-0.5">{swatches}</div>
      <span>{maxValue > 0 ? formatValue(maxValue) : '—'}</span>
    </div>
  )
}
