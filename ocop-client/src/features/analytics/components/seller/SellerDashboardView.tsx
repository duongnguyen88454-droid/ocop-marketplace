import { DashboardLayout } from '../shared/DashboardLayout'
import { useState } from 'react'
import { useSellerReport } from '../../hooks/seller/useSellerReport'
import { initialFilters } from '../../utils/adminDashboard'
import type { SellerFilters } from '../../types/sellerDashboard.types'
import { ConversionCharts } from '../shared/ConversionCharts'
import { ReportBody, ReportPanel } from '../shared/ReportPanel'
import { SellerDashboardFilterBar } from './SellerDashboardFilterBar'
import { SellerDashboardStatsBar } from './SellerDashboardStatsBar'
import { SellerRevenueChart } from './SellerRevenueChart'
import { RankingChart } from './RankingChart'
import { ProductPerformanceTable } from './ProductPerformanceTable'
import { SellerAlerts } from './SellerAlerts'

export function SellerDashboardView() {
  const [filters, set] = useState<SellerFilters>(initialFilters)
  const { productId, channel, from, to } = filters
  const products = useSellerReport('products', { from, to, channel })
  const funnel = useSellerReport('funnel-and-destinations', filters)
  const overview = useSellerReport('overview', filters)
  const select = (id: string) => set({ ...filters, productId: productId === id ? undefined : id })
  return (
    <DashboardLayout
      title="Hiệu quả kinh doanh"
      description={
        overview.data?.cooperativeName ??
        'Theo dõi doanh thu, sản phẩm và hoạt động của hợp tác xã.'
      }
    >
      <SellerDashboardFilterBar filters={filters} set={set} items={products.data?.items} />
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
            {({ items }) => <RankingChart selected={productId} select={select} products={items} />}
          </ReportBody>
        </ReportPanel>
      </div>
      <div className="grid gap-4 @min-[56rem]:grid-cols-2">
        <ConversionCharts
          report={funnel}
          select={(c) => set({ ...filters, channel: c === channel ? undefined : c })}
        />
      </div>
      <div className="grid gap-4 @min-[56rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ReportPanel title="Thị trường tiêu thụ" hint="Top 6 tỉnh nhận hàng theo doanh thu">
          <ReportBody report={funnel}>
            {(data) => <RankingChart destinations={data.destinations} />}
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
              select={select}
            />
          )}
        </ReportBody>
      </ReportPanel>
    </DashboardLayout>
  )
}
