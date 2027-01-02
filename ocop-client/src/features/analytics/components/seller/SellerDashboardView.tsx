import { useState } from 'react'

import { useSellerReport } from '../../hooks/seller/useSellerReport'
import type { SellerFilters } from '../../types/sellerDashboard.types'
import { initialFilters } from '../../utils/adminDashboard'
import { buildSellerActiveBadges } from '../../utils/analyticsFilterConfig'
import { ActiveFiltersBar } from '../shared/ActiveFiltersBar'
import { ConversionCharts } from '../shared/ConversionCharts'
import { DashboardLayout } from '../shared/DashboardLayout'
import { ReportBody, ReportPanel } from '../shared/ReportPanel'
import { ProductPerformanceTable } from './ProductPerformanceTable'
import { RankingChart } from './RankingChart'
import { SellerAlerts } from './SellerAlerts'
import { SellerDashboardFilterBar } from './SellerDashboardFilterBar'
import { SellerDashboardStatsBar } from './SellerDashboardStatsBar'
import { SellerDestinationMapPanel } from './SellerDestinationMapPanel'
import { SellerRevenueChart } from './SellerRevenueChart'

// Màn hình điều phối Seller HTX BI Dashboard
export function SellerDashboardView() {
  const [filters, set] = useState<SellerFilters>(initialFilters)
  const { productId, channel, from, to, isPerishable, ocopStar } = filters
  const products = useSellerReport('products', {
    from,
    to,
    channel,
    isPerishable,
    ocopStar,
  })
  const funnel = useSellerReport('funnel-and-destinations', filters)
  const overview = useSellerReport('overview', filters)

  const selectProduct = (id: string) =>
    set({ ...filters, productId: productId === id ? undefined : id })

  const selectedProductName = products.data?.items.find(
    (item) => item.productId === productId,
  )?.productName
  const activeBadges = buildSellerActiveBadges(filters, selectedProductName, set)

  return (
    <DashboardLayout>
      <SellerDashboardFilterBar
        filters={filters}
        set={set}
        items={products.data?.items}
      />
      <ActiveFiltersBar
        badges={activeBadges}
        onClearAll={() => set(initialFilters())}
      />

      <ReportBody report={overview} height="h-32">
        {(data) => <SellerDashboardStatsBar k={data.kpis} />}
      </ReportBody>

      <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SellerRevenueChart filters={filters} />
        <ReportPanel
          title="Sản phẩm bán chạy"
          hint="Top 6 toàn HTX theo số lượng bán · Chọn thanh để lọc báo cáo"
        >
          <ReportBody report={products}>
            {({ items }) => (
              <RankingChart
                selected={productId}
                select={selectProduct}
                products={items}
              />
            )}
          </ReportBody>
        </ReportPanel>
      </div>

      <div className="grid gap-4 @min-[56rem]:grid-cols-2">
        <ConversionCharts
          report={funnel}
          select={(c) =>
            set({ ...filters, channel: c === channel ? undefined : c })
          }
        />
      </div>

      <div className="grid gap-4 @min-[56rem]:grid-cols-2">
        <ReportPanel
          title="Bản đồ thị trường tiêu thụ"
          hint=""
        >
          <ReportBody report={funnel} height="h-[420px]">
            {(data) => (
              <SellerDestinationMapPanel destinations={data.destinations} />
            )}
          </ReportBody>
        </ReportPanel>
        <SellerAlerts productId={productId} />
      </div>

      <ReportPanel
        title="Hiệu suất sản phẩm"
        hint="Chọn tên để lọc báo cáo · Tồn kho tính tại thời điểm hiện tại"
      >
        <ReportBody report={products}>
          {({ items }) => (
            <ProductPerformanceTable
              items={items.filter((p) => !productId || p.productId === productId)}
              select={selectProduct}
            />
          )}
        </ReportBody>
      </ReportPanel>
    </DashboardLayout>
  )
}
