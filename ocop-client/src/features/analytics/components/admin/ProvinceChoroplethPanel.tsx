import { useState } from 'react'

import { Button } from '@/components/ui/button'

import { useAdminReport } from '../../hooks/admin/useAdminReport'
import type {
  AnalyticsProvinceMetric,
  ChoroplethPalette,
  ChoroplethProvinceDatum,
  Filters,
} from '../../types/adminDashboard.types'
import { money, number } from '../../utils/adminDashboard'
import { ReportBody, ReportPanel } from '../shared/ReportPanel'
import { VietnamChoroplethMap } from '../shared/VietnamChoroplethMap'
import { ProvinceTopRanking } from './ProvinceTopRanking'

const METRIC_TABS: readonly {
  value: AnalyticsProvinceMetric
  label: string
  palette: ChoroplethPalette
  hint: string
}[] = [
  {
    value: 'supply',
    label: 'Nguồn cung',
    palette: 'green',
    hint: 'Doanh thu cung ứng theo tỉnh của Hợp tác xã',
  },
  {
    value: 'demand',
    label: 'Sức mua',
    palette: 'amber',
    hint: 'Giá trị đơn hàng theo tỉnh/thành giao nhận',
  },
  {
    value: 'traffic',
    label: 'Truy cập',
    palette: 'sky',
    hint: 'Lượt truy cập sản phẩm theo tỉnh từ ocop_analytics',
  },
]

// Điều phối Bản đồ Choropleth 34 tỉnh V2 và bảng Top 6 theo 3 góc nhìn Nguồn cung / Sức mua / Truy cập
export function ProvinceChoroplethPanel({
  filters,
  select,
}: {
  filters: Filters
  select: (code: string) => void
}) {
  const [metric, setMetric] = useState<AnalyticsProvinceMetric>('supply')
  const report = useAdminReport('provinces', { ...filters, metric })
  const activeTab =
    METRIC_TABS.find((tab) => tab.value === metric) ?? METRIC_TABS[0]

  const isTraffic = metric === 'traffic'
  const formatValue = (v: number) =>
    isTraffic ? `${number(v)} lượt` : money(v)

  const tabButtons = METRIC_TABS.map((tab) => (
    <Button
      key={tab.value}
      type="button"
      size="sm"
      variant={metric === tab.value ? 'default' : 'outline'}
      aria-pressed={metric === tab.value}
      onClick={() => setMetric(tab.value)}
      className="h-8 px-2.5 text-xs"
    >
      {tab.label}
    </Button>
  ))

  return (
    <ReportPanel
      title="Bản đồ phân bố 34 tỉnh thành"
      hint={`${activeTab.hint} · Bấm 1 tỉnh để lọc chéo toàn Dashboard`}
      action={<div className="flex flex-wrap gap-1.5">{tabButtons}</div>}
    >
      <ReportBody report={report} height="h-80">
        {({ items, maxValue }) => {
          const mapItems: ChoroplethProvinceDatum[] = items.map((item) => ({
            provinceCode: item.provinceCode,
            provinceName: item.provinceName,
            value: item.value,
            subtitle: isTraffic
              ? `${number(item.secondaryCount)} phiên · ${number(item.orderCount)} hoàn tất`
              : `${number(item.orderCount)} đơn · ${number(item.secondaryCount)} ${
                  metric === 'supply' ? 'HTX' : 'khách mua'
                }`,
          }))

          return (
            <div className="grid grid-cols-1 items-center gap-4 @min-[30rem]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <VietnamChoroplethMap
                items={mapItems}
                maxValue={maxValue}
                selectedCode={filters.provinceCode}
                onSelect={select}
                formatValue={formatValue}
                palette={activeTab.palette}
              />

              <ProvinceTopRanking
                items={items}
                maxValue={maxValue}
                isTraffic={isTraffic}
                selectedCode={filters.provinceCode}
                onSelect={select}
              />
            </div>
          )
        }}
      </ReportBody>
    </ReportPanel>
  )
}
