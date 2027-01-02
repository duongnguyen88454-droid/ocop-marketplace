import { useMemo, useRef, useState } from 'react'

import { getProvinceDisplayName } from '@/constants/vietnamProvinces'
import { cn } from '@/lib/utils'

import type {
  ChoroplethPalette,
  ChoroplethProvinceDatum,
} from '../../types/adminDashboard.types'
import { getChoroplethFillColor } from '../../utils/choroplethColors'
import {
  VIETNAM_ISLANDS,
  VIETNAM_MAP_HEIGHT,
  VIETNAM_MAP_VIEWBOX,
  VIETNAM_MAP_WIDTH,
  VIETNAM_PROVINCE_PATHS_V2,
} from '../../utils/vietnamMapPaths'
import { VietnamMapLegend, VietnamMapTooltip } from './VietnamMapReadout'

interface VietnamChoroplethMapProps {
  items: ChoroplethProvinceDatum[]
  maxValue: number
  selectedCode?: string
  onSelect?: (provinceCode: string) => void
  formatValue: (value: number) => string
  palette?: ChoroplethPalette
  compact?: boolean
}

// Bản đồ Choropleth SVG 34 tỉnh/thành Việt Nam V2 kèm tooltip nổi theo vị trí chuột
export function VietnamChoroplethMap({
  items,
  maxValue,
  selectedCode,
  onSelect,
  formatValue,
  palette = 'green',
  compact = false,
}: VietnamChoroplethMapProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{
    code: string
    x: number
    y: number
    flipLeft: boolean
    flipBelow: boolean
  } | null>(null)

  const datumByCode = useMemo(() => {
    const map = new Map<string, ChoroplethProvinceDatum>()
    for (const item of items) {
      map.set(item.provinceCode, item)
    }
    return map
  }, [items])

  const updatePointerHover = (code: string, clientX: number, clientY: number) => {
    const rect = boxRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = clientX - rect.left
    const y = clientY - rect.top
    setHover({
      code,
      x,
      y,
      flipLeft: x > rect.width * 0.56,
      flipBelow: y < 86,
    })
  }

  const updateFocusHover = (code: string, cx: number, cy: number) => {
    const rect = boxRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = (cx / VIETNAM_MAP_WIDTH) * rect.width
    const y = (cy / VIETNAM_MAP_HEIGHT) * rect.height
    setHover({
      code,
      x,
      y,
      flipLeft: x > rect.width * 0.56,
      flipBelow: y < 86,
    })
  }

  const provincePaths = VIETNAM_PROVINCE_PATHS_V2.map((province) => {
    const value = datumByCode.get(province.code)?.value ?? 0
    const isSelected = selectedCode === province.code
    const isHovered = hover?.code === province.code

    return (
      <path
        key={province.code}
        d={province.d}
        fill={getChoroplethFillColor(value, maxValue, palette)}
        stroke={isSelected || isHovered ? '#172B22' : '#FFFFFF'}
        strokeWidth={isSelected ? 1.8 : isHovered ? 1.3 : 0.85}
        strokeLinejoin="round"
        role={onSelect ? 'button' : undefined}
        tabIndex={onSelect ? 0 : undefined}
        aria-label={`${getProvinceDisplayName(province.code, false)}: ${formatValue(value)}`}
        aria-pressed={onSelect ? isSelected : undefined}
        onMouseEnter={(e) =>
          updatePointerHover(province.code, e.clientX, e.clientY)
        }
        onMouseMove={(e) =>
          updatePointerHover(province.code, e.clientX, e.clientY)
        }
        onMouseLeave={() => setHover(null)}
        onFocus={() => updateFocusHover(province.code, province.cx, province.cy)}
        onBlur={() => setHover(null)}
        onClick={() => onSelect?.(province.code)}
        onKeyDown={(e) => {
          if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onSelect(province.code)
          }
        }}
        className={cn(
          'transition-colors duration-150 focus:outline-none',
          onSelect && 'cursor-pointer',
        )}
      />
    )
  })

  const islandMarkers = VIETNAM_ISLANDS.map((island) => (
    <g key={island.name} className="pointer-events-none select-none">
      <circle cx={island.x} cy={island.y} r={2.2} fill="#7B8F84" />
      <circle cx={island.x + 5.5} cy={island.y + 3} r={1.5} fill="#7B8F84" />
      <text
        x={island.x - 14}
        y={island.y + 15}
        fontSize="9.5"
        fill="#55665D"
        fontWeight="500"
      >
        {island.name}
      </text>
    </g>
  ))

  const hoverDatum = hover ? datumByCode.get(hover.code) : undefined
  const hoverName = hover
    ? (hoverDatum?.provinceName ?? getProvinceDisplayName(hover.code, false))
    : null

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        ref={boxRef}
        className={cn(
          'relative flex w-full items-center justify-center rounded-xl bg-background/70 p-1.5',
          compact ? 'h-[420px]' : 'h-[460px]',
        )}
      >
        <svg
          viewBox={VIETNAM_MAP_VIEWBOX}
          className="h-full w-auto max-w-full"
          role="img"
          aria-label="Bản đồ phân bố 34 tỉnh thành Việt Nam"
        >
          {provincePaths}
          {islandMarkers}
        </svg>

        {hover && hoverName && (
          <VietnamMapTooltip
            name={hoverName}
            datum={hoverDatum}
            formatValue={formatValue}
            x={hover.x}
            y={hover.y}
            flipLeft={hover.flipLeft}
            flipBelow={hover.flipBelow}
          />
        )}
      </div>

      <VietnamMapLegend
        palette={palette}
        maxValue={maxValue}
        formatValue={formatValue}
      />
    </div>
  )
}
