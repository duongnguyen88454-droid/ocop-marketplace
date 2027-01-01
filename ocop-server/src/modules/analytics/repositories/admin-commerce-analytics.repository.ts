import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  ApprovalStatus,
  DisputeStatus,
  EscrowStatus,
  OrderPaymentStatus,
  PayoutBatchStatus,
  RefundStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { VIETNAM_PROVINCES_V2 } from '../../../common/constants/vietnam-provinces.constant.js';
import type {
  AdminAnalyticsDrillDownQueryDto,
  AnalyticsGranularity,
  AnalyticsProvinceMetric,
} from '../dto/admin-analytics-filter.query.dto.js';
import type {
  AdminCooperativeScatterItem,
  AdminDrillDownOrderRow,
  AdminDrillDownProductRow,
  AdminDrillDownSecurityRow,
  AdminProvinceMetricItem,
  AdminTimeSeriesPoint,
  CooperativeQuadrant,
  HighCancelCooperativeAlert,
  LoginAnomalyAlertItem,
  PaymentHealthDailyItem,
  ResolvedAdminAnalyticsFilters,
} from '../interfaces/admin-analytics.interface.js';
import {
  matchProvinceCodeFromAddress,
  resolveTargetProvinceCodes,
} from '../utils/analytics-filter.util.js';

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

interface SqlWhereBuild {
  clauses: string[];
  params: unknown[];
}

/**
 * Repository truy vấn tổng hợp cho Admin BI Dashboard từ CSDL nghiệp vụ chính (`neondb`).
 * Mọi phép lọc ngày đều quy đổi về múi giờ `Asia/Ho_Chi_Minh` (`UTC+7`).
 */
@Injectable()
export class AdminCommerceAnalyticsRepository {
  constructor(
    @InjectDataSource()
    private readonly commerceDb: DataSource,
  ) {}

  private buildSubOrderFilterSql(
    filters: ResolvedAdminAnalyticsFilters,
    alias = 'so',
    orderAlias = 'o',
    coopAlias = 'c',
  ): SqlWhereBuild {
    const clauses: string[] = [
      `${orderAlias}.created_at >= $1`,
      `${orderAlias}.created_at <= $2`,
    ];
    const params: unknown[] = [filters.range.startAt, filters.range.endAt];

    const provinces = resolveTargetProvinceCodes(
      filters.region,
      filters.provinceCode,
    );
    if (provinces && provinces.length > 0) {
      params.push(provinces);
      clauses.push(`${coopAlias}.province_code = ANY($${params.length})`);
    }

    if (filters.coopId) {
      params.push(filters.coopId);
      clauses.push(`${alias}.coop_id = $${params.length}`);
    }

    if (filters.orderIdsFilter !== undefined) {
      if (filters.orderIdsFilter.length === 0) {
        clauses.push('1 = 0');
      } else {
        params.push(filters.orderIdsFilter);
        clauses.push(`${orderAlias}.id = ANY($${params.length})`);
      }
    }

    if (filters.isPerishable !== undefined || filters.ocopStar !== undefined) {
      const prodConds: string[] = [];
      if (filters.isPerishable !== undefined) {
        params.push(filters.isPerishable);
        prodConds.push(`p.is_perishable = $${params.length}`);
      }
      if (filters.ocopStar !== undefined) {
        params.push(filters.ocopStar);
        prodConds.push(`p.ocop_star = $${params.length}`);
      }
      clauses.push(
        `EXISTS (
          SELECT 1 FROM sub_order_items soi
          INNER JOIN products p ON p.id = soi.product_id
          WHERE soi.sub_order_id = ${alias}.id
            AND ${prodConds.join(' AND ')}
        )`,
      );
    }

    return { clauses, params };
  }

  /**
   * 1. Lấy các KPI tài chính & vận hành tổng quan trên `neondb`.
   */
  async getOverviewMetrics(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<CommerceOverviewMetrics> {
    const { clauses, params } = this.buildSubOrderFilterSql(filters);
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    params.push(paidStatuses);
    const paidIdx = params.length;

    params.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = params.length;

    params.push(SubOrderStatus.PENDING);
    const pendingIdx = params.length;

    params.push([EscrowStatus.HELD, EscrowStatus.FROZEN]);
    const escrowHeldIdx = params.length;

    const kpiSql = `
      SELECT
        COALESCE(SUM(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN so.sub_total + so.shipping_fee ELSE 0 END), 0) AS gmv,
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.platform_fee ELSE 0 END), 0) AS "platformFee",
        COALESCE(SUM(CASE
          WHEN sl.escrow_status::text = ANY($${escrowHeldIdx})
          THEN sl.net_coop_amount ELSE 0 END), 0) AS "escrowHeldAmount",
        COUNT(DISTINCT CASE
          WHEN o.payment_status::text = ANY($${paidIdx})
          THEN o.id END)::int AS "paidOrderCount",
        COUNT(so.id)::int AS "subOrderCount",
        COUNT(CASE
          WHEN so.order_status::text = $${cancelledIdx}
          THEN 1 END)::int AS "cancelledSubOrderCount",
        COUNT(CASE
          WHEN so.order_status::text = $${pendingIdx}
            AND o.payment_status::text = ANY($${paidIdx})
            AND so.confirm_deadline_at IS NOT NULL
            AND so.confirm_deadline_at < NOW()
          THEN 1 END)::int AS "overdueConfirmCount"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      INNER JOIN cooperatives c ON c.id = so.coop_id
      LEFT JOIN split_ledgers sl ON sl.sub_order_id = so.id
      WHERE ${clauses.join(' AND ')}
    `;

    const [kpiRows, disputeRows, refundRows, payoutRows] = await Promise.all([
      this.commerceDb.query<Record<string, string | number>[]>(kpiSql, params),
      this.commerceDb.query<{ cnt: number }[]>(
        `SELECT COUNT(*)::int AS cnt FROM disputes WHERE status::text <> $1`,
        [DisputeStatus.RESOLVED],
      ),
      this.commerceDb.query<{ cnt: number; amt: string | number }[]>(
        `SELECT COUNT(*)::int AS cnt, COALESCE(SUM(amount), 0) AS amt
         FROM refunds WHERE status::text = ANY($1)`,
        [[RefundStatus.PENDING, RefundStatus.PROCESSING]],
      ),
      this.commerceDb.query<{ cnt: number; amt: string | number }[]>(
        `SELECT COUNT(*)::int AS cnt, COALESCE(SUM(total_amount), 0) AS amt
         FROM payout_batches WHERE status::text = $1`,
        [PayoutBatchStatus.PENDING_TRANSFER],
      ),
    ]);

    const row = kpiRows[0] ?? {};
    const gmv = Math.round(Number(row.gmv ?? 0));
    const paidOrderCount = Number(row.paidOrderCount ?? 0);
    const subOrderCount = Number(row.subOrderCount ?? 0);
    const cancelledSubOrderCount = Number(row.cancelledSubOrderCount ?? 0);

    return {
      gmv,
      platformFee: Math.round(Number(row.platformFee ?? 0)),
      escrowHeldAmount: Math.round(Number(row.escrowHeldAmount ?? 0)),
      paidOrderCount,
      subOrderCount,
      avgOrderValue:
        paidOrderCount > 0 ? Math.round(gmv / paidOrderCount) : 0,
      cancelledSubOrderCount,
      cancelRate:
        subOrderCount > 0
          ? Math.round((cancelledSubOrderCount / subOrderCount) * 10000) / 100
          : 0,
      overdueConfirmCount: Number(row.overdueConfirmCount ?? 0),
      openDisputeCount: Number(disputeRows[0]?.cnt ?? 0),
      pendingRefundCount: Number(refundRows[0]?.cnt ?? 0),
      pendingRefundAmount: Math.round(Number(refundRows[0]?.amt ?? 0)),
      pendingPayoutCount: Number(payoutRows[0]?.cnt ?? 0),
      pendingPayoutAmount: Math.round(Number(payoutRows[0]?.amt ?? 0)),
    };
  }

  /**
   * 2. Chuỗi thời gian doanh thu, phí sàn, số đơn và đơn hủy theo ngày hoặc tuần (`UTC+7`).
   */
  async getTimeSeriesMetrics(
    filters: ResolvedAdminAnalyticsFilters,
    granularity: AnalyticsGranularity,
  ): Promise<AdminTimeSeriesPoint[]> {
    const { clauses, params } = this.buildSubOrderFilterSql(filters);
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    params.push(paidStatuses);
    const paidIdx = params.length;
    params.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = params.length;

    const truncUnit = granularity === 'week' ? 'week' : 'day';
    const sql = `
      SELECT
        TO_CHAR(DATE_TRUNC('${truncUnit}', o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh'), 'YYYY-MM-DD') AS "bucketDate",
        COALESCE(SUM(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN so.sub_total + so.shipping_fee ELSE 0 END), 0) AS gmv,
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.platform_fee ELSE 0 END), 0) AS "platformFee",
        COUNT(DISTINCT CASE
          WHEN o.payment_status::text = ANY($${paidIdx})
          THEN o.id END)::int AS "orderCount",
        COUNT(CASE
          WHEN so.order_status::text = $${cancelledIdx}
          THEN 1 END)::int AS "cancelledCount"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      INNER JOIN cooperatives c ON c.id = so.coop_id
      LEFT JOIN split_ledgers sl ON sl.sub_order_id = so.id
      WHERE ${clauses.join(' AND ')}
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const rows =
      await this.commerceDb.query<Record<string, string | number>[]>(
        sql,
        params,
      );

    return rows.map((row) => {
      const gmv = Math.round(Number(row.gmv ?? 0));
      const orderCount = Number(row.orderCount ?? 0);
      return {
        bucketDate: String(row.bucketDate),
        gmv,
        platformFee: Math.round(Number(row.platformFee ?? 0)),
        orderCount,
        avgOrderValue: orderCount > 0 ? Math.round(gmv / orderCount) : 0,
        cancelledCount: Number(row.cancelledCount ?? 0),
      };
    });
  }

  /**
   * 3. Bản đồ 34 tỉnh/thành theo góc nhìn `supply` (kho HTX) hoặc `demand` (địa chỉ nhận Buyer).
   */
  async getProvinceMetrics(
    filters: ResolvedAdminAnalyticsFilters,
    metric: Exclude<AnalyticsProvinceMetric, 'traffic'>,
  ): Promise<AdminProvinceMetricItem[]> {
    const { clauses, params } = this.buildSubOrderFilterSql(filters);
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    params.push(paidStatuses);
    const paidIdx = params.length;
    params.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = params.length;

    const mapByCode = new Map<
      string,
      { value: number; orderCount: number; secondaryCount: number }
    >();

    if (metric === 'supply') {
      const sql = `
        SELECT
          c.province_code AS "provinceCode",
          COALESCE(SUM(so.sub_total + so.shipping_fee), 0) AS value,
          COUNT(DISTINCT o.id)::int AS "orderCount",
          COUNT(DISTINCT c.id)::int AS "coopCount"
        FROM sub_orders so
        INNER JOIN orders o ON o.id = so.order_id
        INNER JOIN cooperatives c ON c.id = so.coop_id
        WHERE ${clauses.join(' AND ')}
          AND o.payment_status::text = ANY($${paidIdx})
          AND so.order_status::text <> $${cancelledIdx}
        GROUP BY c.province_code
      `;
      const rows =
        await this.commerceDb.query<Record<string, string | number>[]>(
          sql,
          params,
        );
      for (const row of rows) {
        mapByCode.set(String(row.provinceCode), {
          value: Math.round(Number(row.value ?? 0)),
          orderCount: Number(row.orderCount ?? 0),
          secondaryCount: Number(row.coopCount ?? 0),
        });
      }
    } else {
      const sql = `
        SELECT
          o.id AS "orderId",
          o.shipping_address AS "shippingAddress",
          COALESCE(SUM(so.sub_total + so.shipping_fee), 0) AS value
        FROM sub_orders so
        INNER JOIN orders o ON o.id = so.order_id
        INNER JOIN cooperatives c ON c.id = so.coop_id
        WHERE ${clauses.join(' AND ')}
          AND o.payment_status::text = ANY($${paidIdx})
          AND so.order_status::text <> $${cancelledIdx}
        GROUP BY o.id, o.shipping_address
      `;
      const rows =
        await this.commerceDb.query<Record<string, string | number>[]>(
          sql,
          params,
        );
      for (const row of rows) {
        const matchedCode = matchProvinceCodeFromAddress(
          String(row.shippingAddress ?? ''),
        );
        if (!matchedCode) continue;
        const curr = mapByCode.get(matchedCode) ?? {
          value: 0,
          orderCount: 0,
          secondaryCount: 0,
        };
        curr.value += Math.round(Number(row.value ?? 0));
        curr.orderCount += 1;
        curr.secondaryCount += 1;
        mapByCode.set(matchedCode, curr);
      }
    }

    const targetCodes = resolveTargetProvinceCodes(
      filters.region,
      filters.provinceCode,
    );
    const provinceList = targetCodes
      ? VIETNAM_PROVINCES_V2.filter((p) => targetCodes.includes(p.code))
      : VIETNAM_PROVINCES_V2;

    return provinceList.map((province) => {
      const data = mapByCode.get(province.code);
      return {
        provinceCode: province.code,
        provinceName: province.name,
        region: province.region,
        value: data?.value ?? 0,
        orderCount: data?.orderCount ?? 0,
        secondaryCount: data?.secondaryCount ?? 0,
      };
    });
  }

  /**
   * 4. Dữ liệu Scatter Plot 4 góc phần tư hiệu suất HTX (`revenue` vs `fiveStarRate`).
   */
  async getCooperativeScatterMetrics(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<{
    thresholds: { avgRevenue: number; avgFiveStarRate: number };
    items: AdminCooperativeScatterItem[];
  }> {
    const coopConds: string[] = ['c.approval_status::text = $1'];
    const coopParams: unknown[] = [ApprovalStatus.APPROVED];

    const provinces = resolveTargetProvinceCodes(
      filters.region,
      filters.provinceCode,
    );
    if (provinces && provinces.length > 0) {
      coopParams.push(provinces);
      coopConds.push(`c.province_code = ANY($${coopParams.length})`);
    }
    if (filters.coopId) {
      coopParams.push(filters.coopId);
      coopConds.push(`c.id = $${coopParams.length}`);
    }

    const { clauses, params: subParams } = this.buildSubOrderFilterSql(
      filters,
      'so',
      'o',
      'c2',
    );
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    subParams.push(paidStatuses);
    const paidIdx = subParams.length;
    subParams.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = subParams.length;

    const reviewsTableCheck = await this.commerceDb.query<
      { tbl: string | null }[]
    >(`SELECT to_regclass('public.reviews') AS tbl`);
    const hasReviewsTable = Boolean(reviewsTableCheck[0]?.tbl);

    const coopsSql = `
      SELECT
        c.id AS "coopId",
        c.cooperative_name AS "cooperativeName",
        c.province_code AS "provinceCode",
        (SELECT COUNT(*)::int FROM products p WHERE p.coop_id = c.id AND p.is_active = true) AS "productCount"
      FROM cooperatives c
      WHERE ${coopConds.join(' AND ')}
      ORDER BY c.cooperative_name ASC
    `;

    const orderAggSql = `
      SELECT
        so.coop_id AS "coopId",
        COALESCE(SUM(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN so.sub_total ELSE 0 END), 0) AS revenue,
        COUNT(so.id)::int AS "orderCount",
        COUNT(CASE WHEN so.order_status::text = $${cancelledIdx} THEN 1 END)::int AS "cancelledCount",
        COUNT(d.id)::int AS "disputeCount"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      INNER JOIN cooperatives c2 ON c2.id = so.coop_id
      LEFT JOIN disputes d ON d.sub_order_id = so.id
      WHERE ${clauses.join(' AND ')}
      GROUP BY so.coop_id
    `;

    const reviewAggSql = hasReviewsTable
      ? `
        SELECT
          p.coop_id AS "coopId",
          COUNT(r.id)::int AS "reviewCount",
          COUNT(CASE WHEN r.rating = 5 THEN 1 END)::int AS "fiveStarCount",
          COALESCE(AVG(r.rating), 0) AS "avgRating"
        FROM reviews r
        INNER JOIN products p ON p.id = r.product_id
        WHERE r.created_at >= $1 AND r.created_at <= $2
        GROUP BY p.coop_id
      `
      : null;

    const [coopRows, orderRows, reviewRows] = await Promise.all([
      this.commerceDb.query<Record<string, string | number>[]>(
        coopsSql,
        coopParams,
      ),
      this.commerceDb.query<Record<string, string | number>[]>(
        orderAggSql,
        subParams,
      ),
      reviewAggSql
        ? this.commerceDb.query<Record<string, string | number>[]>(
            reviewAggSql,
            [filters.range.startAt, filters.range.endAt],
          )
        : Promise.resolve([]),
    ]);

    const orderMap = new Map(orderRows.map((r) => [String(r.coopId), r]));
    const reviewMap = new Map(reviewRows.map((r) => [String(r.coopId), r]));

    const rawItems = coopRows.map((coop) => {
      const coopId = String(coop.coopId);
      const ord = orderMap.get(coopId);
      const rev = reviewMap.get(coopId);

      const revenue = Math.round(Number(ord?.revenue ?? 0));
      const orderCount = Number(ord?.orderCount ?? 0);
      const cancelledCount = Number(ord?.cancelledCount ?? 0);
      const disputeCount = Number(ord?.disputeCount ?? 0);
      const reviewCount = Number(rev?.reviewCount ?? 0);
      const fiveStarCount = Number(rev?.fiveStarCount ?? 0);
      const avgRating =
        reviewCount > 0
          ? Math.round(Number(rev?.avgRating ?? 0) * 100) / 100
          : 0;
      const fiveStarRate =
        reviewCount > 0
          ? Math.round((fiveStarCount / reviewCount) * 10000) / 100
          : 0;
      const cleanOrders = Math.max(0, orderCount - cancelledCount - disputeCount);
      const cleanOrderRate =
        orderCount > 0
          ? Math.round((cleanOrders / orderCount) * 10000) / 100
          : 100;

      return {
        coopId,
        cooperativeName: String(coop.cooperativeName),
        provinceCode: String(coop.provinceCode),
        revenue,
        fiveStarRate,
        avgRating,
        reviewCount,
        fiveStarCount,
        orderCount,
        cancelledCount,
        disputeCount,
        cleanOrderRate,
        productCount: Number(coop.productCount ?? 0),
      };
    });

    const avgRevenue =
      rawItems.length > 0
        ? Math.round(
            rawItems.reduce((sum, item) => sum + item.revenue, 0) /
              rawItems.length,
          )
        : 0;
    const avgFiveStarRate =
      rawItems.length > 0
        ? Math.round(
            (rawItems.reduce((sum, item) => sum + item.fiveStarRate, 0) /
              rawItems.length) *
              100,
          ) / 100
        : 0;

    const items: AdminCooperativeScatterItem[] = rawItems.map((item) => {
      let quadrant: CooperativeQuadrant;
      if (item.revenue >= avgRevenue && item.fiveStarRate >= avgFiveStarRate) {
        quadrant = 'LEADER';
      } else if (
        item.revenue < avgRevenue &&
        item.fiveStarRate >= avgFiveStarRate
      ) {
        quadrant = 'POTENTIAL';
      } else if (
        item.revenue >= avgRevenue &&
        item.fiveStarRate < avgFiveStarRate
      ) {
        quadrant = 'QUALITY_RISK';
      } else {
        quadrant = 'NEEDS_BOOST';
      }
      return { ...item, quadrant };
    });

    return {
      thresholds: { avgRevenue, avgFiveStarRate },
      items,
    };
  }

  /**
   * 5. Cảnh báo An toàn vận hành phía nghiệp vụ (`neondb`):
   *    - Tỷ lệ lỗi thanh toán (`FAILED` / `EXPIRED` / `OVERPAYMENT`).
   *    - HTX hủy đơn cao bất thường.
   *    - Tài khoản đăng nhập từ nhiều IP khác nhau (`auth_tokens`).
   */
  async getSecurityAlerts(filters: ResolvedAdminAnalyticsFilters): Promise<{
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
    tokenIpAnomalies: LoginAnomalyAlertItem[];
  }> {
    const paymentDailySql = `
      SELECT
        TO_CHAR(DATE_TRUNC('day', p.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh'), 'YYYY-MM-DD') AS "bucketDate",
        COUNT(CASE WHEN p.status::text = 'PAID' THEN 1 END)::int AS "paidCount",
        COUNT(CASE WHEN p.status::text = 'FAILED' THEN 1 END)::int AS "failedCount",
        COUNT(CASE WHEN p.status::text = 'EXPIRED' THEN 1 END)::int AS "expiredCount",
        COUNT(CASE WHEN p.status::text = 'OVERPAYMENT' THEN 1 END)::int AS "overpaymentCount"
      FROM payments p
      WHERE p.created_at >= $1 AND p.created_at <= $2
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const { clauses, params: subParams } = this.buildSubOrderFilterSql(filters);
    subParams.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = subParams.length;

    const cancelAlertSql = `
      SELECT
        c.id AS "coopId",
        c.cooperative_name AS "cooperativeName",
        c.province_code AS "provinceCode",
        COUNT(so.id)::int AS "totalSubOrders",
        COUNT(CASE WHEN so.order_status::text = $${cancelledIdx} THEN 1 END)::int AS "cancelledCount",
        MAX(CASE WHEN so.order_status::text = $${cancelledIdx} THEN so.reject_reason END) AS "topReason"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      INNER JOIN cooperatives c ON c.id = so.coop_id
      WHERE ${clauses.join(' AND ')}
      GROUP BY c.id, c.cooperative_name, c.province_code
      HAVING COUNT(CASE WHEN so.order_status::text = $${cancelledIdx} THEN 1 END) > 0
      ORDER BY "cancelledCount" DESC
      LIMIT 10
    `;

    const authIpAnomalySql = `
      SELECT
        u.email AS identifier,
        COUNT(DISTINCT NULLIF(at.ip_address, ''))::int AS "ipCount",
        COUNT(at.id)::int AS "attemptCount",
        MAX(at.ip_address) AS "latestIp",
        MAX(at.created_at) AS "lastSeenAt"
      FROM auth_tokens at
      INNER JOIN users u ON u.id = at.user_id
      WHERE at.created_at >= $1 AND at.created_at <= $2
      GROUP BY u.id, u.email
      HAVING COUNT(DISTINCT NULLIF(at.ip_address, '')) >= 3
      ORDER BY "ipCount" DESC, "attemptCount" DESC
      LIMIT 10
    `;

    const [paymentRows, cancelRows, authRows] = await Promise.all([
      this.commerceDb.query<Record<string, string | number>[]>(
        paymentDailySql,
        [filters.range.startAt, filters.range.endAt],
      ),
      this.commerceDb.query<Record<string, string | number | null>[]>(
        cancelAlertSql,
        subParams,
      ),
      this.commerceDb.query<Record<string, string | number | Date | null>[]>(
        authIpAnomalySql,
        [filters.range.startAt, filters.range.endAt],
      ),
    ]);

    const daily: PaymentHealthDailyItem[] = paymentRows.map((row) => ({
      bucketDate: String(row.bucketDate),
      paidCount: Number(row.paidCount ?? 0),
      failedCount: Number(row.failedCount ?? 0),
      expiredCount: Number(row.expiredCount ?? 0),
      overpaymentCount: Number(row.overpaymentCount ?? 0),
    }));

    const paidCount = daily.reduce((s, d) => s + d.paidCount, 0);
    const failedCount = daily.reduce((s, d) => s + d.failedCount, 0);
    const expiredCount = daily.reduce((s, d) => s + d.expiredCount, 0);
    const overpaymentCount = daily.reduce((s, d) => s + d.overpaymentCount, 0);
    const totalAttempts =
      paidCount + failedCount + expiredCount + overpaymentCount;
    const errorCount = failedCount + expiredCount + overpaymentCount;

    const highCancelCooperatives: HighCancelCooperativeAlert[] = cancelRows
      .map((row) => {
        const total = Number(row.totalSubOrders ?? 0);
        const cancelled = Number(row.cancelledCount ?? 0);
        const cancelRate =
          total > 0 ? Math.round((cancelled / total) * 10000) / 100 : 0;
        return {
          coopId: String(row.coopId),
          cooperativeName: String(row.cooperativeName),
          provinceCode: String(row.provinceCode),
          totalSubOrders: total,
          cancelledCount: cancelled,
          cancelRate,
          topReason: row.topReason ? String(row.topReason) : null,
        };
      })
      .filter((item) => item.cancelledCount >= 2 || item.cancelRate >= 20);

    const tokenIpAnomalies: LoginAnomalyAlertItem[] = authRows.map((row) => ({
      source: 'AUTH_TOKENS',
      identifier: String(row.identifier),
      ipCount: Number(row.ipCount ?? 0),
      attemptCount: Number(row.attemptCount ?? 0),
      latestIp: row.latestIp ? String(row.latestIp) : null,
      lastSeenAt: new Date(row.lastSeenAt as string | Date),
    }));

    return {
      paymentSummary: {
        totalAttempts,
        paidCount,
        failedCount,
        expiredCount,
        overpaymentCount,
        errorRate:
          totalAttempts > 0
            ? Math.round((errorCount / totalAttempts) * 10000) / 100
            : 0,
        daily,
      },
      highCancelCooperatives,
      tokenIpAnomalies,
    };
  }

  /**
   * 6. Drill-down chi tiết từ các biểu đồ xuống danh sách Đơn hàng / Sản phẩm / Cảnh báo bảo mật.
   */
  async getDrillDownItems(
    filters: ResolvedAdminAnalyticsFilters,
    query: AdminAnalyticsDrillDownQueryDto,
  ): Promise<{
    total: number;
    items: Array<
      | AdminDrillDownOrderRow
      | AdminDrillDownProductRow
      | AdminDrillDownSecurityRow
    >;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    if (query.type === 'products') {
      const { clauses, params } = this.buildSubOrderFilterSql(filters);
      const paidStatuses = [
        OrderPaymentStatus.PAID,
        OrderPaymentStatus.PARTIALLY_REFUNDED,
      ];
      params.push(paidStatuses);
      const paidIdx = params.length;
      params.push(SubOrderStatus.CANCELLED);
      const cancelledIdx = params.length;

      const prodFilterClauses: string[] = [];
      if (filters.isPerishable !== undefined) {
        params.push(filters.isPerishable);
        prodFilterClauses.push(`p.is_perishable = $${params.length}`);
      }
      if (filters.ocopStar !== undefined) {
        params.push(filters.ocopStar);
        prodFilterClauses.push(`p.ocop_star = $${params.length}`);
      }
      const prodExtraSql =
        prodFilterClauses.length > 0
          ? `AND ${prodFilterClauses.join(' AND ')}`
          : '';

      const baseFrom = `
        FROM sub_order_items soi
        INNER JOIN sub_orders so ON so.id = soi.sub_order_id
        INNER JOIN orders o ON o.id = so.order_id
        INNER JOIN cooperatives c ON c.id = so.coop_id
        INNER JOIN products p ON p.id = soi.product_id
        WHERE ${clauses.join(' AND ')}
          AND o.payment_status::text = ANY($${paidIdx})
          AND so.order_status::text <> $${cancelledIdx}
          ${prodExtraSql}
      `;

      const countSql = `SELECT COUNT(DISTINCT p.id)::int AS total ${baseFrom}`;
      params.push(limit, offset);
      const dataSql = `
        SELECT
          p.id AS "productId",
          p.name AS "productName",
          c.id AS "coopId",
          c.cooperative_name AS "cooperativeName",
          c.province_code AS "provinceCode",
          p.ocop_star AS "ocopStar",
          p.is_perishable AS "isPerishable",
          p.sold_count AS "soldCount",
          p.rating_avg AS "ratingAvg",
          COALESCE(SUM(soi.line_total), 0) AS "revenueInPeriod",
          COALESCE(SUM(soi.quantity), 0)::int AS "unitsSoldInPeriod"
        ${baseFrom}
        GROUP BY p.id, p.name, c.id, c.cooperative_name, c.province_code, p.ocop_star, p.is_perishable, p.sold_count, p.rating_avg
        ORDER BY "revenueInPeriod" DESC
        LIMIT $${params.length - 1} OFFSET $${params.length}
      `;

      const [countRows, rows] = await Promise.all([
        this.commerceDb.query<{ total: number }[]>(
          countSql,
          params.slice(0, params.length - 2),
        ),
        this.commerceDb.query<Record<string, unknown>[]>(dataSql, params),
      ]);

      return {
        total: Number(countRows[0]?.total ?? 0),
        items: rows.map((r) => ({
          productId: String(r.productId),
          productName: String(r.productName),
          coopId: String(r.coopId),
          cooperativeName: String(r.cooperativeName),
          provinceCode: String(r.provinceCode),
          ocopStar: r.ocopStar === null ? null : Number(r.ocopStar),
          isPerishable: Boolean(r.isPerishable),
          soldCount: Number(r.soldCount ?? 0),
          ratingAvg: Number(r.ratingAvg ?? 0),
          revenueInPeriod: Math.round(Number(r.revenueInPeriod ?? 0)),
          unitsSoldInPeriod: Number(r.unitsSoldInPeriod ?? 0),
        })),
      };
    }

    if (query.type === 'security' && query.alertCategory === 'payment_failed') {
      const params: unknown[] = [
        filters.range.startAt,
        filters.range.endAt,
        ['FAILED', 'EXPIRED', 'OVERPAYMENT'],
      ];
      const countSql = `
        SELECT COUNT(*)::int AS total
        FROM payments p
        WHERE p.created_at >= $1 AND p.created_at <= $2
          AND p.status::text = ANY($3)
      `;
      params.push(limit, offset);
      const dataSql = `
        SELECT
          p.id,
          p.txn_ref AS "txnRef",
          p.status::text AS status,
          p.method::text AS method,
          p.amount,
          p.created_at AS "createdAt",
          o.order_code AS "orderCode"
        FROM payments p
        INNER JOIN orders o ON o.id = p.order_id
        WHERE p.created_at >= $1 AND p.created_at <= $2
          AND p.status::text = ANY($3)
        ORDER BY p.created_at DESC
        LIMIT $4 OFFSET $5
      `;
      const [countRows, rows] = await Promise.all([
        this.commerceDb.query<{ total: number }[]>(countSql, params.slice(0, 3)),
        this.commerceDb.query<Record<string, unknown>[]>(dataSql, params),
      ]);

      return {
        total: Number(countRows[0]?.total ?? 0),
        items: rows.map((r) => ({
          category: 'payment_failed',
          title: `[${String(r.status)}] ${String(r.orderCode)} (${String(r.method)})`,
          detail: `Mã GD: ${String(r.txnRef)} — Số tiền: ${Math.round(Number(r.amount)).toLocaleString('vi-VN')}đ`,
          referenceId: String(r.id),
          severity: String(r.status) === 'OVERPAYMENT' ? 'HIGH' : 'MEDIUM',
          occurredAt: new Date(r.createdAt as string | Date),
        })),
      };
    }

    // Mặc định `type === 'orders'` hoặc `type === 'security'` với `alertCategory === 'order_cancelled'`
    const { clauses, params } = this.buildSubOrderFilterSql(filters);
    if (query.date) {
      params.push(query.date);
      clauses.push(
        `TO_CHAR(o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') = $${params.length}`,
      );
    }
    if (
      query.type === 'security' &&
      query.alertCategory === 'order_cancelled'
    ) {
      params.push(SubOrderStatus.CANCELLED);
      clauses.push(`so.order_status::text = $${params.length}`);
    }

    const baseFrom = `
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      INNER JOIN cooperatives c ON c.id = so.coop_id
      WHERE ${clauses.join(' AND ')}
    `;
    const countSql = `SELECT COUNT(*)::int AS total ${baseFrom}`;
    params.push(limit, offset);
    const dataSql = `
      SELECT
        so.id AS "subOrderId",
        o.id AS "orderId",
        o.order_code AS "orderCode",
        c.id AS "coopId",
        c.cooperative_name AS "cooperativeName",
        c.province_code AS "provinceCode",
        so.sub_total AS "subTotal",
        so.shipping_fee AS "shippingFee",
        so.order_status::text AS "orderStatus",
        o.payment_status::text AS "paymentStatus",
        so.reject_reason AS "rejectReason",
        so.created_at AS "createdAt"
      ${baseFrom}
      ORDER BY so.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const [countRows, rows] = await Promise.all([
      this.commerceDb.query<{ total: number }[]>(
        countSql,
        params.slice(0, params.length - 2),
      ),
      this.commerceDb.query<Record<string, unknown>[]>(dataSql, params),
    ]);

    return {
      total: Number(countRows[0]?.total ?? 0),
      items: rows.map((r) => ({
        subOrderId: String(r.subOrderId),
        orderId: String(r.orderId),
        orderCode: String(r.orderCode),
        coopId: String(r.coopId),
        cooperativeName: String(r.cooperativeName),
        provinceCode: String(r.provinceCode),
        subTotal: Math.round(Number(r.subTotal ?? 0)),
        shippingFee: Math.round(Number(r.shippingFee ?? 0)),
        orderStatus: String(r.orderStatus),
        paymentStatus: String(r.paymentStatus),
        rejectReason: typeof r.rejectReason === 'string' ? r.rejectReason : null,
        createdAt: new Date(r.createdAt as string | Date),
      })),
    };
  }
}
