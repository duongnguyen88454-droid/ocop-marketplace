import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { VIETNAM_PROVINCES_V2 } from '../../../common/constants/vietnam-provinces.constant.js';
import {
  DisputeStatus,
  OrderPaymentStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import type { AnalyticsGranularity } from '../dto/admin-analytics-filter.query.dto.js';
import type {
  HtxAnalyticsAlertsAndBatchesResponse,
  HtxCommerceOverviewMetrics,
  HtxDestinationProvinceItem,
  HtxTimeSeriesPoint,
  ResolvedHtxAnalyticsFilters,
} from '../interfaces/htx-analytics.interface.js';
import { matchProvinceCodeFromAddress } from '../utils/analytics-filter.util.js';

const EXPIRING_SOON_DAYS = 14;
const LOW_STOCK_THRESHOLD = 20;

function formatDateColumn(value: unknown): string | null {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return null;
}

export interface HtxProductCommerceRow {
  productId: string;
  productName: string;
  ocopStar: number | null;
  isPerishable: boolean;
  isActive: boolean;
  revenueInPeriod: number;
  unitsSoldInPeriod: number;
  orderCount: number;
  avgRating: number;
  reviewCount: number;
  fiveStarCount: number;
  availableStock: number;
  nearestExpiryDate: string | null;
  expiringSoonQty: number;
}

interface SqlWhereBuild {
  clauses: string[];
  params: unknown[];
}

/**
 * Repository truy vấn tổng hợp cho HTX Seller Dashboard từ CSDL nghiệp vụ (`neondb`).
 * Mọi truy vấn luôn ràng buộc chặt theo `coopId` của HTX đăng nhập và múi giờ `UTC+7`.
 */
@Injectable()
export class HtxCommerceAnalyticsRepository {
  constructor(
    @InjectDataSource()
    private readonly commerceDb: DataSource,
  ) {}

  // Xây điều kiện lọc sub_orders theo coopId, ngày, kênh Marketing, sản phẩm/sao OCOP
  private buildSubOrderFilterSql(
    filters: ResolvedHtxAnalyticsFilters,
    alias = 'so',
    orderAlias = 'o',
  ): SqlWhereBuild {
    const clauses: string[] = [
      `${alias}.coop_id = $1`,
      `${orderAlias}.created_at >= $2`,
      `${orderAlias}.created_at <= $3`,
    ];
    const params: unknown[] = [
      filters.coopId,
      filters.range.startAt,
      filters.range.endAt,
    ];

    if (filters.orderIdsFilter !== undefined) {
      if (filters.orderIdsFilter.length === 0) {
        clauses.push('1 = 0');
      } else {
        params.push(filters.orderIdsFilter);
        clauses.push(`${orderAlias}.id = ANY($${params.length})`);
      }
    }

    if (
      filters.productId ||
      filters.isPerishable !== undefined ||
      filters.ocopStar !== undefined
    ) {
      const prodConds: string[] = [];
      if (filters.productId) {
        params.push(filters.productId);
        prodConds.push(`p.id = $${params.length}`);
      }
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

  private async hasReviewsTable(): Promise<boolean> {
    const check = await this.commerceDb.query<{ tbl: string | null }[]>(
      `SELECT to_regclass('public.reviews') AS tbl`,
    );
    return Boolean(check[0]?.tbl);
  }

  /**
   * 1. KPI tài chính, đơn hàng, đánh giá & cảnh báo tồn kho FEFO của riêng HTX.
   */
  async getOverviewMetrics(
    filters: ResolvedHtxAnalyticsFilters,
  ): Promise<{ cooperativeName: string; metrics: HtxCommerceOverviewMetrics }> {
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

    params.push(SubOrderStatus.SHIPPING);
    const shippingIdx = params.length;

    params.push(SubOrderStatus.DELIVERED);
    const deliveredIdx = params.length;

    const orderKpiSql = `
      SELECT
        COALESCE(SUM(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN so.sub_total ELSE 0 END), 0) AS "grossRevenue",
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.platform_fee ELSE 0 END), 0) AS "platformFee",
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.net_coop_amount ELSE 0 END), 0) AS "netRevenue",
        COALESCE(SUM(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN so.shipping_fee ELSE 0 END), 0) AS "shippingFeeTotal",
        COUNT(so.id)::int AS "subOrderCount",
        COUNT(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN 1 END)::int AS "paidSubOrderCount",
        COUNT(CASE
          WHEN so.order_status::text = $${pendingIdx} AND o.payment_status::text = ANY($${paidIdx})
          THEN 1 END)::int AS "pendingConfirmCount",
        COUNT(CASE
          WHEN so.order_status::text = $${pendingIdx}
            AND o.payment_status::text = ANY($${paidIdx})
            AND so.confirm_deadline_at IS NOT NULL
            AND so.confirm_deadline_at < NOW()
          THEN 1 END)::int AS "overdueConfirmCount",
        COUNT(CASE WHEN so.order_status::text = $${shippingIdx} THEN 1 END)::int AS "shippingCount",
        COUNT(CASE WHEN so.order_status::text = $${deliveredIdx} THEN 1 END)::int AS "deliveredCount",
        COUNT(CASE WHEN so.order_status::text = $${cancelledIdx} THEN 1 END)::int AS "cancelledCount"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      -- Chỉ tính đơn con đã thu tiền, kể cả đơn được hoàn sau đó.
      INNER JOIN split_ledgers sl ON sl.sub_order_id = so.id
      WHERE ${clauses.join(' AND ')}
    `;

    const todayVn = getTodayVnDateString();
    const soonDateVn = getTodayVnDateString(
      new Date(Date.now() + EXPIRING_SOON_DAYS * 86_400_000),
    );
    const hasReviews = await this.hasReviewsTable();

    const reviewParams: unknown[] = [
      filters.coopId,
      filters.range.startAt,
      filters.range.endAt,
    ];
    let reviewProductFilter = '';
    if (filters.productId) {
      reviewParams.push(filters.productId);
      reviewProductFilter = `AND p.id = $${reviewParams.length}`;
    }

    const [coopRows, orderRows, disputeRows, stockRows, reviewRows] =
      await Promise.all([
        this.commerceDb.query<Record<string, string | number>[]>(
          `SELECT cooperative_name AS "cooperativeName", wallet_balance AS "walletBalance", escrow_balance AS "escrowBalance"
           FROM cooperatives WHERE id = $1 LIMIT 1`,
          [filters.coopId],
        ),
        this.commerceDb.query<Record<string, string | number>[]>(
          orderKpiSql,
          params,
        ),
        this.commerceDb.query<{ cnt: number }[]>(
          `SELECT COUNT(d.id)::int AS cnt
           FROM disputes d
           INNER JOIN sub_orders so ON so.id = d.sub_order_id
           WHERE so.coop_id = $1 AND d.status::text <> $2`,
          [filters.coopId, DisputeStatus.RESOLVED],
        ),
        this.commerceDb.query<Record<string, number>[]>(
          `SELECT
             COUNT(DISTINCT CASE WHEN p.is_active = true THEN p.id END)::int AS "activeProductCount",
             COUNT(DISTINCT CASE
               WHEN pb.id IS NOT NULL AND pb.remaining_qty > 0
                 AND pb.expiry_date >= $2 AND pb.expiry_date <= $3
               THEN pb.id END)::int AS "expiringBatchCount",
             COUNT(DISTINCT CASE
               WHEN pb.id IS NOT NULL AND pb.remaining_qty > 0 AND pb.expiry_date < $2
               THEN pb.id END)::int AS "expiredStockBatchCount",
             (
               SELECT COUNT(*)::int FROM (
                 SELECT p2.id
                 FROM products p2
                 LEFT JOIN product_batches pb2 ON pb2.product_id = p2.id AND pb2.expiry_date >= $2
                 WHERE p2.coop_id = $1 AND p2.is_active = true
                 GROUP BY p2.id
                 HAVING COALESCE(SUM(pb2.remaining_qty), 0) <= $4
               ) low_tbl
             ) AS "lowStockProductCount"
           FROM products p
           LEFT JOIN product_batches pb ON pb.product_id = p.id
           WHERE p.coop_id = $1`,
          [filters.coopId, todayVn, soonDateVn, LOW_STOCK_THRESHOLD],
        ),
        hasReviews
          ? this.commerceDb.query<Record<string, string | number>[]>(
              `SELECT
                 COUNT(r.id)::int AS "reviewCount",
                 COUNT(CASE WHEN r.rating = 5 THEN 1 END)::int AS "fiveStarCount",
                 COALESCE(AVG(r.rating), 0) AS "avgRating"
               FROM reviews r
               INNER JOIN products p ON p.id = r.product_id
               WHERE p.coop_id = $1
                 AND r.created_at >= $2
                 AND r.created_at <= $3
                 ${reviewProductFilter}`,
              reviewParams,
            )
          : Promise.resolve([]),
      ]);

    const coopRow = coopRows[0] ?? {};
    const row = orderRows[0] ?? {};
    const stockRow = stockRows[0] ?? {};
    const reviewRow = reviewRows[0] ?? {};

    const grossRevenue = Math.round(Number(row.grossRevenue ?? 0));
    const subOrderCount = Number(row.subOrderCount ?? 0);
    const paidSubOrderCount = Number(row.paidSubOrderCount ?? 0);
    const cancelledCount = Number(row.cancelledCount ?? 0);

    return {
      cooperativeName: String(coopRow.cooperativeName ?? ''),
      metrics: {
        grossRevenue,
        platformFee: Math.round(Number(row.platformFee ?? 0)),
        netRevenue: Math.round(Number(row.netRevenue ?? 0)),
        shippingFeeTotal: Math.round(Number(row.shippingFeeTotal ?? 0)),
        walletBalance: Math.round(Number(coopRow.walletBalance ?? 0)),
        escrowBalance: Math.round(Number(coopRow.escrowBalance ?? 0)),
        subOrderCount,
        paidSubOrderCount,
        avgSubOrderValue:
          paidSubOrderCount > 0 ? Math.round(grossRevenue / paidSubOrderCount) : 0,
        pendingConfirmCount: Number(row.pendingConfirmCount ?? 0),
        overdueConfirmCount: Number(row.overdueConfirmCount ?? 0),
        shippingCount: Number(row.shippingCount ?? 0),
        deliveredCount: Number(row.deliveredCount ?? 0),
        cancelledCount,
        cancelRate:
          subOrderCount > 0
            ? Math.round((cancelledCount / subOrderCount) * 10000) / 100
            : 0,
        openDisputeCount: Number(disputeRows[0]?.cnt ?? 0),
        avgRating: Math.round(Number(reviewRow.avgRating ?? 0) * 100) / 100,
        reviewCount: Number(reviewRow.reviewCount ?? 0),
        fiveStarCount: Number(reviewRow.fiveStarCount ?? 0),
        activeProductCount: Number(stockRow.activeProductCount ?? 0),
        expiringBatchCount: Number(stockRow.expiringBatchCount ?? 0),
        expiredStockBatchCount: Number(stockRow.expiredStockBatchCount ?? 0),
        lowStockProductCount: Number(stockRow.lowStockProductCount ?? 0),
      },
    };
  }

  /**
   * 2. Chuỗi thời gian doanh thu thuần & đơn hàng theo ngày/tuần (`UTC+7`) của HTX.
   */
  async getTimeSeriesMetrics(
    filters: ResolvedHtxAnalyticsFilters,
    granularity: AnalyticsGranularity,
  ): Promise<HtxTimeSeriesPoint[]> {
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
          THEN so.sub_total ELSE 0 END), 0) AS "grossRevenue",
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.platform_fee ELSE 0 END), 0) AS "platformFee",
        COALESCE(SUM(CASE
          WHEN sl.id IS NOT NULL AND so.order_status::text <> $${cancelledIdx}
          THEN sl.net_coop_amount ELSE 0 END), 0) AS "netRevenue",
        COUNT(CASE
          WHEN o.payment_status::text = ANY($${paidIdx}) AND so.order_status::text <> $${cancelledIdx}
          THEN 1 END)::int AS "subOrderCount",
        COUNT(CASE WHEN so.order_status::text = $${cancelledIdx} THEN 1 END)::int AS "cancelledCount"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      LEFT JOIN split_ledgers sl ON sl.sub_order_id = so.id
      WHERE ${clauses.join(' AND ')}
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    const rows = await this.commerceDb.query<Record<string, string | number>[]>(
      sql,
      params,
    );

    return rows.map((row) => {
      const grossRevenue = Math.round(Number(row.grossRevenue ?? 0));
      const subOrderCount = Number(row.subOrderCount ?? 0);
      return {
        bucketDate: String(row.bucketDate),
        grossRevenue,
        platformFee: Math.round(Number(row.platformFee ?? 0)),
        netRevenue: Math.round(Number(row.netRevenue ?? 0)),
        subOrderCount,
        cancelledCount: Number(row.cancelledCount ?? 0),
        avgSubOrderValue:
          subOrderCount > 0 ? Math.round(grossRevenue / subOrderCount) : 0,
      };
    });
  }

  /**
   * 3. Hiệu suất doanh số, đánh giá và tồn kho FEFO từng sản phẩm thuộc HTX.
   */
  async getProductCommerceMetrics(
    filters: ResolvedHtxAnalyticsFilters,
  ): Promise<HtxProductCommerceRow[]> {
    const prodConds: string[] = ['p.coop_id = $1'];
    const prodParams: unknown[] = [filters.coopId];
    if (filters.productId) {
      prodParams.push(filters.productId);
      prodConds.push(`p.id = $${prodParams.length}`);
    }
    if (filters.isPerishable !== undefined) {
      prodParams.push(filters.isPerishable);
      prodConds.push(`p.is_perishable = $${prodParams.length}`);
    }
    if (filters.ocopStar !== undefined) {
      prodParams.push(filters.ocopStar);
      prodConds.push(`p.ocop_star = $${prodParams.length}`);
    }

    const { clauses: orderClauses, params: orderParams } =
      this.buildSubOrderFilterSql(filters);
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    orderParams.push(paidStatuses);
    const paidIdx = orderParams.length;
    orderParams.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = orderParams.length;

    const todayVn = getTodayVnDateString();
    const soonDateVn = getTodayVnDateString(
      new Date(Date.now() + EXPIRING_SOON_DAYS * 86_400_000),
    );
    const hasReviews = await this.hasReviewsTable();

    const productsSql = `
      SELECT
        p.id AS "productId",
        p.name AS "productName",
        p.ocop_star AS "ocopStar",
        p.is_perishable AS "isPerishable",
        p.is_active AS "isActive"
      FROM products p
      WHERE ${prodConds.join(' AND ')}
      ORDER BY p.name ASC
    `;

    const salesSql = `
      SELECT
        soi.product_id AS "productId",
        COALESCE(SUM(soi.line_total), 0) AS "revenueInPeriod",
        COALESCE(SUM(soi.quantity), 0)::int AS "unitsSoldInPeriod",
        COUNT(DISTINCT so.id)::int AS "orderCount"
      FROM sub_order_items soi
      INNER JOIN sub_orders so ON so.id = soi.sub_order_id
      INNER JOIN orders o ON o.id = so.order_id
      WHERE ${orderClauses.join(' AND ')}
        AND o.payment_status::text = ANY($${paidIdx})
        AND so.order_status::text <> $${cancelledIdx}
      GROUP BY soi.product_id
    `;

    const batchSql = `
      SELECT
        pb.product_id AS "productId",
        COALESCE(SUM(CASE WHEN pb.expiry_date >= $2 THEN pb.remaining_qty ELSE 0 END), 0)::int AS "availableStock",
        MIN(CASE WHEN pb.expiry_date >= $2 AND pb.remaining_qty > 0 THEN TO_CHAR(pb.expiry_date, 'YYYY-MM-DD') ELSE NULL END) AS "nearestExpiryDate",
        COALESCE(SUM(CASE WHEN pb.expiry_date >= $2 AND pb.expiry_date <= $3 THEN pb.remaining_qty ELSE 0 END), 0)::int AS "expiringSoonQty"
      FROM product_batches pb
      INNER JOIN products p ON p.id = pb.product_id
      WHERE p.coop_id = $1
      GROUP BY pb.product_id
    `;

    const [productRows, salesRows, batchRows, reviewRows] = await Promise.all([
      this.commerceDb.query<Record<string, unknown>[]>(productsSql, prodParams),
      this.commerceDb.query<Record<string, string | number>[]>(
        salesSql,
        orderParams,
      ),
      this.commerceDb.query<Record<string, unknown>[]>(batchSql, [
        filters.coopId,
        todayVn,
        soonDateVn,
      ]),
      hasReviews
        ? this.commerceDb.query<Record<string, string | number>[]>(
            `SELECT
               r.product_id AS "productId",
               COUNT(r.id)::int AS "reviewCount",
               COUNT(CASE WHEN r.rating = 5 THEN 1 END)::int AS "fiveStarCount",
               COALESCE(AVG(r.rating), 0) AS "avgRating"
             FROM reviews r
             INNER JOIN products p ON p.id = r.product_id
             WHERE p.coop_id = $1 AND r.created_at >= $2 AND r.created_at <= $3
             GROUP BY r.product_id`,
            [filters.coopId, filters.range.startAt, filters.range.endAt],
          )
        : Promise.resolve([]),
    ]);

    const salesMap = new Map(salesRows.map((r) => [String(r.productId), r]));
    const batchMap = new Map(batchRows.map((r) => [String(r.productId), r]));
    const reviewMap = new Map(reviewRows.map((r) => [String(r.productId), r]));

    return productRows.map((prod) => {
      const productId = String(prod.productId);
      const sale = salesMap.get(productId);
      const batch = batchMap.get(productId);
      const rev = reviewMap.get(productId);

      return {
        productId,
        productName: String(prod.productName),
        ocopStar: prod.ocopStar === null ? null : Number(prod.ocopStar),
        isPerishable: Boolean(prod.isPerishable),
        isActive: Boolean(prod.isActive),
        revenueInPeriod: Math.round(Number(sale?.revenueInPeriod ?? 0)),
        unitsSoldInPeriod: Number(sale?.unitsSoldInPeriod ?? 0),
        orderCount: Number(sale?.orderCount ?? 0),
        avgRating: Math.round(Number(rev?.avgRating ?? 0) * 100) / 100,
        reviewCount: Number(rev?.reviewCount ?? 0),
        fiveStarCount: Number(rev?.fiveStarCount ?? 0),
        availableStock: Number(batch?.availableStock ?? 0),
        nearestExpiryDate: formatDateColumn(batch?.nearestExpiryDate),
        expiringSoonQty: Number(batch?.expiringSoonQty ?? 0),
      };
    });
  }

  /**
   * 4. Phân bố thị trường mua sỉ của HTX theo 34 tỉnh/thành V2 (suy đoán từ địa chỉ giao hàng).
   */
  async getDestinationProvinceBreakdown(
    filters: ResolvedHtxAnalyticsFilters,
  ): Promise<HtxDestinationProvinceItem[]> {
    const { clauses, params } = this.buildSubOrderFilterSql(filters);
    const paidStatuses = [
      OrderPaymentStatus.PAID,
      OrderPaymentStatus.PARTIALLY_REFUNDED,
    ];
    params.push(paidStatuses);
    const paidIdx = params.length;
    params.push(SubOrderStatus.CANCELLED);
    const cancelledIdx = params.length;

    const sql = `
      SELECT
        o.shipping_address AS "shippingAddress",
        so.sub_total AS "subTotal"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      WHERE ${clauses.join(' AND ')}
        AND o.payment_status::text = ANY($${paidIdx})
        AND so.order_status::text <> $${cancelledIdx}
    `;

    const rows = await this.commerceDb.query<
      { shippingAddress: string; subTotal: number }[]
    >(sql, params);

    const provinceMetaMap = new Map(
      VIETNAM_PROVINCES_V2.map((p) => [p.code, p]),
    );
    const grouped = new Map<string, { revenue: number; count: number }>();

    for (const row of rows) {
      const code = matchProvinceCodeFromAddress(row.shippingAddress);
      if (!code) continue;
      const curr = grouped.get(code) ?? { revenue: 0, count: 0 };
      curr.revenue += Math.round(Number(row.subTotal ?? 0));
      curr.count += 1;
      grouped.set(code, curr);
    }

    return Array.from(grouped.entries())
      .map(([provinceCode, stat]) => {
        const meta = provinceMetaMap.get(provinceCode);
        return {
          provinceCode,
          provinceName: meta?.name ?? provinceCode,
          region: meta?.region ?? 'SOUTH',
          revenue: stat.revenue,
          subOrderCount: stat.count,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }

  /**
   * 5. Bảng điều hành nhanh cho HTX: đơn chờ SLA 24h, lô sắp/đã hết hạn còn tồn, khiếu nại mở, sổ cái gần nhất.
   */
  async getAlertsAndBatches(
    coopId: string,
    productId?: string,
  ): Promise<HtxAnalyticsAlertsAndBatchesResponse> {
    const todayVn = getTodayVnDateString();
    const soonDateVn = getTodayVnDateString(
      new Date(Date.now() + EXPIRING_SOON_DAYS * 86_400_000),
    );

    const batchParams: unknown[] = [coopId, soonDateVn];
    const batchProductSql = productId
      ? (() => {
          batchParams.push(productId);
          return `AND p.id = $${batchParams.length}`;
        })()
      : '';

    const pendingSql = `
      SELECT
        so.id AS "subOrderId",
        o.id AS "orderId",
        o.order_code AS "orderCode",
        so.sub_total AS "subTotal",
        so.shipping_fee AS "shippingFee",
        so.created_at AS "createdAt",
        so.confirm_deadline_at AS "confirmDeadlineAt",
        (so.confirm_deadline_at IS NOT NULL AND so.confirm_deadline_at < NOW()) AS "isOverdue"
      FROM sub_orders so
      INNER JOIN orders o ON o.id = so.order_id
      WHERE so.coop_id = $1
        AND so.order_status::text = $2
        AND o.payment_status::text = ANY($3)
      ORDER BY so.confirm_deadline_at ASC NULLS LAST, so.created_at ASC
      LIMIT 20
    `;

    const batchSql = `
      SELECT
        pb.id AS "batchId",
        pb.batch_code AS "batchCode",
        p.id AS "productId",
        p.name AS "productName",
        p.is_perishable AS "isPerishable",
        TO_CHAR(pb.expiry_date, 'YYYY-MM-DD') AS "expiryDate",
        pb.remaining_qty AS "remainingQty"
      FROM product_batches pb
      INNER JOIN products p ON p.id = pb.product_id
      WHERE p.coop_id = $1
        AND pb.remaining_qty > 0
        AND pb.expiry_date <= $2
        ${batchProductSql}
      ORDER BY pb.expiry_date ASC
      LIMIT 20
    `;

    const disputeSql = `
      SELECT
        d.id AS "disputeId",
        so.id AS "subOrderId",
        o.order_code AS "orderCode",
        d.reason,
        d.status::text AS status,
        d.created_at AS "createdAt"
      FROM disputes d
      INNER JOIN sub_orders so ON so.id = d.sub_order_id
      INNER JOIN orders o ON o.id = so.order_id
      WHERE so.coop_id = $1
        AND d.status::text <> $2
      ORDER BY d.created_at DESC
      LIMIT 20
    `;

    const ledgerSql = `
      SELECT
        sl.id AS "ledgerId",
        sl.sub_order_id AS "subOrderId",
        o.order_code AS "orderCode",
        sl.gross_amount AS "grossAmount",
        sl.platform_fee AS "platformFee",
        sl.net_coop_amount AS "netCoopAmount",
        sl.escrow_status::text AS "escrowStatus",
        sl.escrow_release_at AS "escrowReleaseAt",
        sl.created_at AS "createdAt"
      FROM split_ledgers sl
      INNER JOIN sub_orders so ON so.id = sl.sub_order_id
      INNER JOIN orders o ON o.id = so.order_id
      WHERE sl.coop_id = $1
      ORDER BY sl.created_at DESC
      LIMIT 15
    `;

    const [pendingRows, batchRows, disputeRows, ledgerRows] = await Promise.all([
      this.commerceDb.query<Record<string, unknown>[]>(pendingSql, [
        coopId,
        SubOrderStatus.PENDING,
        [OrderPaymentStatus.PAID, OrderPaymentStatus.PARTIALLY_REFUNDED],
      ]),
      this.commerceDb.query<Record<string, unknown>[]>(batchSql, batchParams),
      this.commerceDb.query<Record<string, unknown>[]>(disputeSql, [
        coopId,
        DisputeStatus.RESOLVED,
      ]),
      this.commerceDb.query<Record<string, unknown>[]>(ledgerSql, [coopId]),
    ]);

    const todayUtc = new Date(`${todayVn}T00:00:00Z`).getTime();

    return {
      coopId,
      pendingSlaSubOrders: pendingRows.map((r) => ({
        subOrderId: String(r.subOrderId),
        orderId: String(r.orderId),
        orderCode: String(r.orderCode),
        subTotal: Math.round(Number(r.subTotal ?? 0)),
        shippingFee: Math.round(Number(r.shippingFee ?? 0)),
        createdAt: new Date(r.createdAt as string | Date),
        confirmDeadlineAt: r.confirmDeadlineAt
          ? new Date(r.confirmDeadlineAt as string | Date)
          : null,
        isOverdue: Boolean(r.isOverdue),
      })),
      expiringBatches: batchRows.map((r) => {
        const expDateStr = formatDateColumn(r.expiryDate) ?? todayVn;
        const expUtc = new Date(`${expDateStr}T00:00:00Z`).getTime();
        const daysLeft = Math.round((expUtc - todayUtc) / 86_400_000);
        return {
          batchId: String(r.batchId),
          batchCode: String(r.batchCode),
          productId: String(r.productId),
          productName: String(r.productName),
          isPerishable: Boolean(r.isPerishable),
          expiryDate: expDateStr,
          remainingQty: Number(r.remainingQty ?? 0),
          daysLeft,
          batchAlertStatus: daysLeft < 0 ? 'EXPIRED' : 'EXPIRING_SOON',
        };
      }),
      openDisputes: disputeRows.map((r) => ({
        disputeId: String(r.disputeId),
        subOrderId: String(r.subOrderId),
        orderCode: String(r.orderCode),
        reason: String(r.reason),
        status: String(r.status),
        createdAt: new Date(r.createdAt as string | Date),
      })),
      recentLedgers: ledgerRows.map((r) => ({
        ledgerId: String(r.ledgerId),
        subOrderId: String(r.subOrderId),
        orderCode: String(r.orderCode),
        grossAmount: Math.round(Number(r.grossAmount ?? 0)),
        platformFee: Math.round(Number(r.platformFee ?? 0)),
        netCoopAmount: Math.round(Number(r.netCoopAmount ?? 0)),
        escrowStatus: String(r.escrowStatus),
        escrowReleaseAt: r.escrowReleaseAt
          ? new Date(r.escrowReleaseAt as string | Date)
          : null,
        createdAt: new Date(r.createdAt as string | Date),
      })),
    };
  }
}
