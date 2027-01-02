export type AnalyticsProvinceMetric = 'supply' | 'demand' | 'traffic'
export type ChoroplethPalette = 'green' | 'amber' | 'sky'
export type VietnamRegion = 'NORTH' | 'CENTRAL' | 'SOUTH'
export type OcopStarFilter = '3' | '4' | '5'
type AnalyticsDrillDownType = 'orders' | 'products' | 'security'
export type AnalyticsSecurityCategory =
  'payment_failed' | 'order_cancelled' | 'bot_traffic' | 'login_anomaly'
export type AdminGranularity = 'day' | 'week' | 'month'
export type Filters = {
  from: string
  to: string
  region?: VietnamRegion
  channel?: string
  provinceCode?: string
  coopId?: string
  isPerishable?: boolean
  ocopStar?: OcopStarFilter
}
export interface VietnamMapProvincePath {
  code: string
  d: string
  cx: number
  cy: number
}
export interface ChoroplethProvinceDatum {
  provinceCode: string
  provinceName: string
  value: number
  subtitle: string
}
export interface ActiveFilterBadge {
  key: string
  label: string
  onRemove: () => void
}
export type Detail = {
  title: string
  type: AnalyticsDrillDownType
  alertCategory?: AnalyticsSecurityCategory
  from?: string
  to?: string
  coopId?: string
}
export type Reports = {
  overview: AdminAnalyticsOverviewResponse
  'time-series': AdminAnalyticsTimeSeriesResponse
  provinces: AdminAnalyticsProvincesResponse
  cooperatives: AdminAnalyticsCooperativesResponse
  funnel: AdminAnalyticsFunnelResponse
  'security-alerts': AdminAnalyticsSecurityAlertsResponse
  'drill-down': AdminAnalyticsDrillDownResponse
}
export interface AdminAnalyticsOverviewResponse {
  range: { from: string; to: string }
  kpis: {
    gmv: number
    platformFee: number
    escrowHeldAmount: number
    paidOrderCount: number
    subOrderCount: number
    avgOrderValue: number
    cancelledSubOrderCount: number
    cancelRate: number
    overdueConfirmCount: number
    openDisputeCount: number
    pendingRefundCount: number
    pendingRefundAmount: number
    pendingPayoutCount: number
    pendingPayoutAmount: number
    pageViews: number
    uniqueVisitors: number
    sessions: number
    orderCompleteEvents: number
    sessionConversionRate: number
    suspiciousTrafficSessions: number
  }
}

export interface AdminTimeSeriesPoint {
  bucketDate: string
  gmv: number
  platformFee: number
  orderCount: number
  avgOrderValue: number
  cancelledCount: number
}

export interface AdminAnalyticsTimeSeriesResponse {
  granularity: AdminGranularity
  range: { from: string; to: string }
  series: AdminTimeSeriesPoint[]
}

export interface AdminProvinceMetricItem {
  provinceCode: string
  provinceName: string
  region: VietnamRegion
  value: number
  orderCount: number
  secondaryCount: number
}

export interface AdminAnalyticsProvincesResponse {
  metric: AnalyticsProvinceMetric
  range: { from: string; to: string }
  maxValue: number
  items: AdminProvinceMetricItem[]
}

export type CooperativeQuadrant = 'LEADER' | 'POTENTIAL' | 'QUALITY_RISK' | 'NEEDS_BOOST'

export interface AdminCooperativeScatterItem {
  coopId: string
  cooperativeName: string
  provinceCode: string
  revenue: number
  fiveStarRate: number
  avgRating: number
  reviewCount: number
  fiveStarCount: number
  orderCount: number
  cancelledCount: number
  disputeCount: number
  cleanOrderRate: number
  productCount: number
  quadrant: CooperativeQuadrant
}

export interface AdminAnalyticsCooperativesResponse {
  range: { from: string; to: string }
  thresholds: {
    avgRevenue: number
    avgFiveStarRate: number
  }
  items: AdminCooperativeScatterItem[]
}

export interface FunnelStepItem {
  step: 'PAGE_VIEW' | 'PRODUCT_VIEW' | 'ADD_TO_CART' | 'CHECKOUT_START' | 'ORDER_COMPLETE'
  label: string
  sessionCount: number
  eventCount: number
  conversionFromPrev: number
  conversionFromTop: number
}

export interface ChannelBreakdownItem {
  channel: string
  label: string
  eventCount: number
  sessionCount: number
  orderCompleteCount: number
}

export interface AdminAnalyticsFunnelResponse {
  range: { from: string; to: string }
  steps: FunnelStepItem[]
  channels: ChannelBreakdownItem[]
}

export interface PaymentHealthDailyItem {
  bucketDate: string
  paidCount: number
  failedCount: number
  expiredCount: number
  overpaymentCount: number
}

export interface HighCancelCooperativeAlert {
  coopId: string
  cooperativeName: string
  provinceCode: string
  totalSubOrders: number
  cancelledCount: number
  cancelRate: number
  topReason: string | null
}

export interface BotTrafficAlertItem {
  visitorId: string
  sessionId: string
  peakPerMinute: number
  totalEvents: number
  targetPath: string
  lastSeenAt: string
}

export interface LoginAnomalyAlertItem {
  source: 'AUTH_TOKENS' | 'LOGIN_FAILED_BURST'
  identifier: string
  ipCount: number
  attemptCount: number
  latestIp: string | null
  lastSeenAt: string
}

export interface AdminAnalyticsSecurityAlertsResponse {
  range: { from: string; to: string }
  paymentSummary: {
    totalAttempts: number
    paidCount: number
    failedCount: number
    expiredCount: number
    overpaymentCount: number
    errorRate: number
    daily: PaymentHealthDailyItem[]
  }
  highCancelCooperatives: HighCancelCooperativeAlert[]
  botTrafficAlerts: BotTrafficAlertItem[]
  loginAnomalyAlerts: LoginAnomalyAlertItem[]
}

export interface AdminDrillDownOrderRow {
  subOrderId: string
  orderId: string
  orderCode: string
  coopId: string
  cooperativeName: string
  provinceCode: string
  subTotal: number
  shippingFee: number
  orderStatus: string
  paymentStatus: string
  rejectReason: string | null
  createdAt: string
}

export interface AdminDrillDownProductRow {
  productId: string
  productName: string
  coopId: string
  cooperativeName: string
  provinceCode: string
  ocopStar: number | null
  isPerishable: boolean
  soldCount: number
  ratingAvg: number
  revenueInPeriod: number
  unitsSoldInPeriod: number
}

export interface AdminDrillDownSecurityRow {
  category: AnalyticsSecurityCategory
  title: string
  detail: string
  referenceId: string
  severity: 'HIGH' | 'MEDIUM'
  occurredAt: string
}

export interface AdminAnalyticsDrillDownResponse {
  type: AnalyticsDrillDownType
  page: number
  total: number
  items: Array<AdminDrillDownOrderRow | AdminDrillDownProductRow | AdminDrillDownSecurityRow>
}
