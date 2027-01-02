import {
  CartesianGrid,
  ReferenceLine,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'

import { Button } from '@/components/ui/button'
import { ChartContainer } from '@/components/ui/chart'

import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type {
  AdminCooperativeScatterItem,
  Detail,
  Filters,
} from '../../types/adminDashboard.types'
import { compact } from '../../utils/adminDashboard'
import { QUADRANT_META, QUADRANT_ORDER } from '../../utils/analyticsFilterConfig'
import { NoData, ReportBody, ReportPanel } from '../shared/ReportPanel'
import { CooperativeScatterTooltip } from './CooperativeScatterTooltip'

// Scatter Plot 4 góc phần tư hiệu suất HTX (kích thước bong bóng theo số đơn, bấm để lọc chéo coopId)
export function CooperativeScatterPanel({
  filters,
  selectedCoopName,
  onSelectCoop,
  open,
}: {
  filters: Filters
  selectedCoopName?: string
  onSelectCoop: (coopId: string, cooperativeName: string) => void
  open: (d: Detail) => void
}) {
  const report = useAdminReport('cooperatives', filters)

  const action = filters.coopId ? (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="h-8 text-xs"
      onClick={() =>
        open({
          title: selectedCoopName
            ? `Sản phẩm · ${selectedCoopName}`
            : 'Sản phẩm của HTX đang chọn',
          type: 'products',
          coopId: filters.coopId,
        })
      }
    >
      Xem sản phẩm HTX
    </Button>
  ) : undefined

  const legendItems = QUADRANT_ORDER.map((quadrant) => (
    <span key={quadrant} className="inline-flex items-center gap-1.5">
      <span
        className="size-2.5 rounded-full"
        style={{ backgroundColor: QUADRANT_META[quadrant].color }}
      />
      <span>{QUADRANT_META[quadrant].label}</span>
    </span>
  ))

  return (
    <ReportPanel
      title="Hiệu quả 4 góc phần tư Hợp tác xã"
      hint="Trục X: Doanh thu · Trục Y: Tỷ lệ 5 sao · Kích thước: Số đơn · Bấm bong bóng để lọc chéo theo HTX"
      action={action}
    >
      <ReportBody report={report}>
        {({ items, thresholds }) => {
          if (!items.length) return <NoData />

          const scatterGroups = QUADRANT_ORDER.map((quadrant) => {
            const groupItems = items.filter((item) => item.quadrant === quadrant)
            if (groupItems.length === 0) return null
            return (
              <Scatter
                key={quadrant}
                name={QUADRANT_META[quadrant].label}
                data={groupItems}
                fill={QUADRANT_META[quadrant].color}
                fillOpacity={0.85}
                cursor="pointer"
                onClick={(entry) => {
                  const payload = entry as unknown as AdminCooperativeScatterItem
                  if (payload?.coopId) {
                    onSelectCoop(payload.coopId, payload.cooperativeName)
                  }
                }}
              />
            )
          })

          return (
            <>
              <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                {legendItems}
              </div>
              <ChartContainer
                className="aspect-auto h-72 w-full"
                config={{ revenue: { color: '#075313' } }}
              >
                <ScatterChart margin={{ right: 20, top: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 4" />
                  <XAxis dataKey="revenue" type="number" name="Doanh thu" tickFormatter={compact} unit=" ₫" />
                  <YAxis dataKey="fiveStarRate" type="number" domain={[0, 100]} unit="%" width={46} />
                  <ZAxis dataKey="orderCount" type="number" range={[60, 380]} name="Số đơn" />
                  <ReferenceLine x={thresholds.avgRevenue} stroke="#A6822A" strokeDasharray="4 4" />
                  <ReferenceLine y={thresholds.avgFiveStarRate} stroke="#A6822A" strokeDasharray="4 4" />
                  <Tooltip
                    content={({ payload }) => (
                      <CooperativeScatterTooltip
                        item={payload?.[0]?.payload as AdminCooperativeScatterItem | undefined}
                      />
                    )}
                  />
                  {scatterGroups}
                </ScatterChart>
              </ChartContainer>
            </>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
