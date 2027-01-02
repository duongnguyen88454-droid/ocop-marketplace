import type { VietnamRegion } from '../../../common/constants/vietnam-provinces.constant.js';
import type {
  AnalyticsDrillDownType,
  AdminGranularity,
  AnalyticsProvinceMetric,
  AnalyticsSecurityCategory,
} from '../dto/admin-analytics-filter.query.dto.js';

export interface ResolvedAnalyticsDateRange {
  fromDate: string; // YYYY-MM-DD UTC+7
  toDate: string; // YYYY-MM-DD UTC+7
  startAt: Date;
  endAt: Date;
}

export interface ResolvedAdminAnalyticsFilters {
  range: ResolvedAnalyticsDateRange;
  region?: VietnamRegion;
  provinceCode?: string;
  coopId?: string;
  categoryId?: string;
  productIds?: string[];
  channel?: string;
  channelNormalized?: string;
  isPerishable?: boolean;
  ocopStar?: number;
  orderIdsFilter?: string[];
}

export interface AdminAnalyticsOverviewResponse {
  range: { from: string; to: string };
  kpis: {
    gmv: number;
    platformFee: number;
    escrowHeldAmount: number;
    paidOrderCount: number;
    subOrderCount: number;
    avgOrderValue: number;
    cancelledSubOrderCount: number;
    cancelRate: number;
    overdueConfirmCount: number;
    openDisputeCount: number;
    pendingRefundCount: number;
    pendingRefundAmount: number;
    pendingPayoutCount: number;
    pendingPayoutAmount: number;
    pageViews: number;
    uniqueVisitors: number;
    sessions: number;
    orderCompleteEvents: number;
    sessionConversionRate: number;
    suspiciousTrafficSessions: number;
  };
}

export interface AdminTimeSeriesPoint {
  bucketDate: string;
  gmv: number;
  platformFee: number;
  orderCount: number;
  avgOrderValue: number;
  cancelledCount: number;
}

export interface AdminAnalyticsTimeSeriesResponse {
  granularity: AdminGranularity;
  range: { from: string; to: string };
  series: AdminTimeSeriesPoint[];
}

export interface AdminProvinceMetricItem {
  provinceCode: string;
  provinceName: string;
  region: VietnamRegion;
  value: number;
  orderCount: number;
  secondaryCount: number;
}

export interface AdminAnalyticsProvincesResponse {
  metric: AnalyticsProvinceMetric;
  range: { from: string; to: string };
  maxValue: number;
  items: AdminProvinceMetricItem[];
}

export type CooperativeQuadrant =
  | 'LEADER'
  | 'POTENTIAL'
  | 'QUALITY_RISK'
  | 'NEEDS_BOOST';

export interface AdminCooperativeScatterItem {
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  revenue: number;
  fiveStarRate: number;
  avgRating: number;
  reviewCount: number;
  fiveStarCount: number;
  orderCount: number;
  cancelledCount: number;
  disputeCount: number;
  cleanOrderRate: number;
  productCount: number;
  quadrant: CooperativeQuadrant;
}

export interface AdminAnalyticsCooperativesResponse {
  range: { from: string; to: string };
  thresholds: {
    avgRevenue: number;
    avgFiveStarRate: number;
  };
  items: AdminCooperativeScatterItem[];
}

export interface FunnelStepItem {
  step:
    | 'PAGE_VIEW'
    | 'PRODUCT_VIEW'
    | 'ADD_TO_CART'
    | 'CHECKOUT_START'
    | 'ORDER_COMPLETE';
  label: string;
  sessionCount: number;
  eventCount: number;
  conversionFromPrev: number;
  conversionFromTop: number;
}

export interface ChannelBreakdownItem {
  channel: string;
  label: string;
  eventCount: number;
  sessionCount: number;
  orderCompleteCount: number;
}

export interface AdminAnalyticsFunnelResponse {
  range: { from: string; to: string };
  steps: FunnelStepItem[];
  channels: ChannelBreakdownItem[];
}

export interface PaymentHealthDailyItem {
  bucketDate: string;
  paidCount: number;
  failedCount: number;
  expiredCount: number;
  overpaymentCount: number;
}

export interface HighCancelCooperativeAlert {
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  totalSubOrders: number;
  cancelledCount: number;
  cancelRate: number;
  topReason: string | null;
}

export interface BotTrafficAlertItem {
  visitorId: string;
  sessionId: string;
  peakPerMinute: number;
  totalEvents: number;
  targetPath: string;
  lastSeenAt: Date;
}

export interface LoginAnomalyAlertItem {
  source: 'AUTH_TOKENS' | 'LOGIN_FAILED_BURST';
  identifier: string;
  ipCount: number;
  attemptCount: number;
  latestIp: string | null;
  lastSeenAt: Date;
}

export interface AdminAnalyticsSecurityAlertsResponse {
  range: { from: string; to: string };
  paymentSummary: {
    totalAttempts: number;
    paidCount: number;
    failedCount: number;
    expiredCount: number;
    overpaymentCount: number;
    errorRate: number;
    daily: PaymentHealthDailyItem[];
  };
  highCancelCooperatives: HighCancelCooperativeAlert[];
  botTrafficAlerts: BotTrafficAlertItem[];
  loginAnomalyAlerts: LoginAnomalyAlertItem[];
}

export interface AdminDrillDownOrderRow {
  subOrderId: string;
  orderId: string;
  orderCode: string;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  subTotal: number;
  shippingFee: number;
  orderStatus: string;
  paymentStatus: string;
  rejectReason: string | null;
  createdAt: Date;
}

export interface AdminDrillDownProductRow {
  productId: string;
  productName: string;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number | null;
  isPerishable: boolean;
  soldCount: number;
  ratingAvg: number;
  revenueInPeriod: number;
  unitsSoldInPeriod: number;
}

export interface AdminDrillDownSecurityRow {
  category: AnalyticsSecurityCategory;
  title: string;
  detail: string;
  referenceId: string;
  severity: 'HIGH' | 'MEDIUM';
  occurredAt: Date;
}

export interface AdminAnalyticsDrillDownResponse {
  type: AnalyticsDrillDownType;
  page: number;
  total: number;
  items: Array<
    | AdminDrillDownOrderRow
    | AdminDrillDownProductRow
    | AdminDrillDownSecurityRow
  >;
}

export interface CommerceOverviewMetrics {
  gmv: number;
  platformFee: number;
  escrowHeldAmount: number;
  paidOrderCount: number;
  subOrderCount: number;
  avgOrderValue: number;
  cancelledSubOrderCount: number;
  cancelRate: number;
  overdueConfirmCount: number;
  openDisputeCount: number;
  pendingRefundCount: number;
  pendingRefundAmount: number;
  pendingPayoutCount: number;
  pendingPayoutAmount: number;
}

export interface SqlWhereBuild {
  clauses: string[];
  params: unknown[];
}

export interface TrafficOverviewMetrics {
  pageViews: number;
  uniqueVisitors: number;
  sessions: number;
  orderCompleteEvents: number;
  sessionConversionRate: number;
  suspiciousTrafficSessions: number;
}
