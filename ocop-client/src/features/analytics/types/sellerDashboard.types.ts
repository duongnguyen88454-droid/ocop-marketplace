import type {
  ChannelBreakdownItem,
  FunnelStepItem,
  OcopStarFilter,
} from './adminDashboard.types'
type VietnamRegion = 'NORTH' | 'CENTRAL' | 'SOUTH'
export type AnalyticsGranularity = 'day' | 'week'
export type SellerFilters = {
  from: string
  to: string
  productId?: string
  channel?: string
  isPerishable?: boolean
  ocopStar?: OcopStarFilter
}
export type SellerReports = {
  overview: HtxAnalyticsOverviewResponse
  'time-series': HtxAnalyticsTimeSeriesResponse
  products: HtxAnalyticsProductsResponse
  'funnel-and-destinations': HtxAnalyticsFunnelAndDestinationsResponse
  'alerts-and-batches': HtxAnalyticsAlertsAndBatchesResponse
}
export interface HtxCommerceOverviewMetrics {
  grossRevenue: number
  platformFee: number
  netRevenue: number
  shippingFeeTotal: number
  walletBalance: number
  escrowBalance: number
  subOrderCount: number
  paidSubOrderCount: number
  avgSubOrderValue: number
  pendingConfirmCount: number
  overdueConfirmCount: number
  shippingCount: number
  deliveredCount: number
  cancelledCount: number
  cancelRate: number
  openDisputeCount: number
  avgRating: number
  reviewCount: number
  fiveStarCount: number
  activeProductCount: number
  expiringBatchCount: number
  expiredStockBatchCount: number
  lowStockProductCount: number
}

export interface HtxTrafficOverviewMetrics {
  productViews: number
  uniqueVisitors: number
  sessions: number
  addToCartEvents: number
  qrScanEvents: number
  orderCompleteEvents: number
  sessionConversionRate: number
}

export interface HtxAnalyticsOverviewResponse {
  coopId: string
  cooperativeName: string
  range: { from: string; to: string }
  kpis: HtxCommerceOverviewMetrics & HtxTrafficOverviewMetrics
}

export interface HtxTimeSeriesPoint {
  bucketDate: string
  grossRevenue: number
  platformFee: number
  netRevenue: number
  subOrderCount: number
  cancelledCount: number
  avgSubOrderValue: number
}

export interface HtxAnalyticsTimeSeriesResponse {
  coopId: string
  granularity: AnalyticsGranularity
  range: { from: string; to: string }
  series: HtxTimeSeriesPoint[]
}

export interface HtxProductPerformanceItem {
  productId: string
  productName: string
  ocopStar: number | null
  isPerishable: boolean
  isActive: boolean
  revenueInPeriod: number
  unitsSoldInPeriod: number
  orderCount: number
  avgRating: number
  reviewCount: number
  fiveStarCount: number
  availableStock: number
  nearestExpiryDate: string | null
  expiringSoonQty: number
  productViews: number
  addToCartCount: number
  viewToCartRate: number
}

export interface HtxAnalyticsProductsResponse {
  coopId: string
  range: { from: string; to: string }
  items: HtxProductPerformanceItem[]
}

export interface HtxDestinationProvinceItem {
  provinceCode: string
  provinceName: string
  region: VietnamRegion
  revenue: number
  subOrderCount: number
}

export interface HtxAnalyticsFunnelAndDestinationsResponse {
  coopId: string
  range: { from: string; to: string }
  steps: FunnelStepItem[]
  channels: ChannelBreakdownItem[]
  destinations: HtxDestinationProvinceItem[]
}

export interface HtxPendingSlaSubOrderItem {
  subOrderId: string
  orderId: string
  orderCode: string
  subTotal: number
  shippingFee: number
  createdAt: string
  confirmDeadlineAt: string | null
  isOverdue: boolean
}

export interface HtxExpiringBatchAlertItem {
  batchId: string
  batchCode: string
  productId: string
  productName: string
  isPerishable: boolean
  expiryDate: string
  remainingQty: number
  daysLeft: number
  batchAlertStatus: 'EXPIRED' | 'EXPIRING_SOON'
}

export interface HtxOpenDisputeAlertItem {
  disputeId: string
  subOrderId: string
  orderCode: string
  reason: string
  status: string
  createdAt: string
}

export interface HtxRecentLedgerItem {
  ledgerId: string
  subOrderId: string
  orderCode: string
  grossAmount: number
  platformFee: number
  netCoopAmount: number
  escrowStatus: string
  escrowReleaseAt: string | null
  createdAt: string
}

export interface HtxAnalyticsAlertsAndBatchesResponse {
  coopId: string
  pendingSlaSubOrders: HtxPendingSlaSubOrderItem[]
  expiringBatches: HtxExpiringBatchAlertItem[]
  openDisputes: HtxOpenDisputeAlertItem[]
  recentLedgers: HtxRecentLedgerItem[]
}
