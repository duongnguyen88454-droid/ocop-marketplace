import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ANALYTICS_DB_CONNECTION } from '../../../config/analytics-database.config.js';
import type {
  ChannelBreakdownItem,
  FunnelStepItem,
} from '../interfaces/admin-analytics.interface.js';
import type {
  HtxTrafficOverviewMetrics,
  ResolvedHtxAnalyticsFilters,
} from '../interfaces/htx-analytics.interface.js';

export interface HtxProductTrafficRow {
  productId: string;
  productViews: number;
  addToCartCount: number;
}

/**
 * Repository truy vấn tổng hợp cho HTX Seller Dashboard từ CSDL Analytics tách riêng (`ocop_analytics`).
 * Lọc chặt theo `coop_id` của HTX và bổ sung lọc `product_id` khi HTX Cross-filter sản phẩm.
 */
@Injectable()
export class HtxTrafficAnalyticsRepository {
  constructor(
    @InjectDataSource(ANALYTICS_DB_CONNECTION)
    private readonly analyticsDb: DataSource,
  ) {}

  private buildChannelCondition(
    channelNormalized: string,
    params: unknown[],
  ): string {
    switch (channelNormalized) {
      case 'STORY':
        return `(te.event_type IN ('STORY_VIEW', 'STORY_PRODUCT_CLICK', 'STORY_COOP_CLICK') OR LOWER(COALESCE(te.utm_source, '')) = 'story')`;
      case 'COLLECTION':
        return `(te.event_type IN ('COLLECTION_VIEW', 'COLLECTION_PRODUCT_CLICK') OR LOWER(COALESCE(te.utm_source, '')) = 'collection')`;
      case 'QR':
        return `(te.event_type = 'QR_SCAN' OR LOWER(COALESCE(te.utm_source, '')) = 'qr')`;
      case 'SEARCH':
        return `te.event_type = 'SEARCH'`;
      case 'DIRECT':
        return `(te.utm_source IS NULL AND te.event_type NOT IN ('LOGIN_SUCCESS', 'LOGIN_FAILED'))`;
      default:
        params.push(channelNormalized.toLowerCase());
        return `LOWER(COALESCE(te.utm_source, '')) = $${params.length}`;
    }
  }

  private buildHtxTrafficWhere(filters: ResolvedHtxAnalyticsFilters): {
    clauses: string[];
    params: unknown[];
  } {
    const clauses: string[] = [
      `te.coop_id = $1`,
      `te.occurred_at >= $2`,
      `te.occurred_at <= $3`,
      `te.event_type NOT IN ('LOGIN_SUCCESS', 'LOGIN_FAILED')`,
    ];
    const params: unknown[] = [
      filters.coopId,
      filters.range.startAt,
      filters.range.endAt,
    ];

    if (filters.productId) {
      params.push(filters.productId);
      clauses.push(`te.product_id = $${params.length}`);
    }

    if (filters.channelNormalized) {
      clauses.push(this.buildChannelCondition(filters.channelNormalized, params));
    }

    return { clauses, params };
  }

  /**
   * 1. KPI lượt xem sản phẩm, thêm vào giỏ, quét QR & chuyển đổi phiên của HTX.
   */
  async getTrafficOverview(
    filters: ResolvedHtxAnalyticsFilters,
  ): Promise<HtxTrafficOverviewMetrics> {
    const { clauses, params } = this.buildHtxTrafficWhere(filters);
    const sql = `
      SELECT
        COUNT(CASE WHEN te.event_type IN ('PRODUCT_VIEW', 'STORY_PRODUCT_CLICK', 'COLLECTION_PRODUCT_CLICK') THEN 1 END)::int AS "productViews",
        COUNT(DISTINCT te.visitor_id)::int AS "uniqueVisitors",
        COUNT(DISTINCT te.session_id)::int AS sessions,
        COUNT(CASE WHEN te.event_type = 'ADD_TO_CART' THEN 1 END)::int AS "addToCartEvents",
        COUNT(CASE WHEN te.event_type = 'QR_SCAN' THEN 1 END)::int AS "qrScanEvents",
        COUNT(DISTINCT CASE
          WHEN te.event_type = 'ORDER_COMPLETE'
            OR EXISTS (
              SELECT 1 FROM traffic_events oc
              WHERE oc.session_id = te.session_id
                AND oc.event_type = 'ORDER_COMPLETE'
                AND oc.occurred_at >= $2
                AND oc.occurred_at <= $3
            )
          THEN te.session_id END)::int AS "orderCompleteEvents"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
    `;

    const rows = await this.analyticsDb.query<Record<string, number>[]>(
      sql,
      params,
    );
    const row = rows[0] ?? {};
    const sessions = Number(row.sessions ?? 0);
    const orderCompleteEvents = Number(row.orderCompleteEvents ?? 0);

    return {
      productViews: Number(row.productViews ?? 0),
      uniqueVisitors: Number(row.uniqueVisitors ?? 0),
      sessions,
      addToCartEvents: Number(row.addToCartEvents ?? 0),
      qrScanEvents: Number(row.qrScanEvents ?? 0),
      orderCompleteEvents,
      sessionConversionRate:
        sessions > 0
          ? Math.round((orderCompleteEvents / sessions) * 10000) / 100
          : 0,
    };
  }

  /**
   * 2. Lượt xem & thêm vào giỏ từng sản phẩm thuộc HTX trên `ocop_analytics`.
   */
  async getProductTrafficMetrics(
    filters: ResolvedHtxAnalyticsFilters,
  ): Promise<HtxProductTrafficRow[]> {
    const { clauses, params } = this.buildHtxTrafficWhere(filters);
    const sql = `
      SELECT
        te.product_id AS "productId",
        COUNT(CASE WHEN te.event_type IN ('PRODUCT_VIEW', 'STORY_PRODUCT_CLICK', 'COLLECTION_PRODUCT_CLICK') THEN 1 END)::int AS "productViews",
        COUNT(CASE WHEN te.event_type = 'ADD_TO_CART' THEN 1 END)::int AS "addToCartCount"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
        AND te.product_id IS NOT NULL
      GROUP BY te.product_id
    `;

    const rows = await this.analyticsDb.query<Record<string, unknown>[]>(
      sql,
      params,
    );

    return rows.map((r) => ({
      productId: String(r.productId),
      productViews: Number(r.productViews ?? 0),
      addToCartCount: Number(r.addToCartCount ?? 0),
    }));
  }

  /**
   * 3. Phễu chuyển đổi sản phẩm HTX (Xem SP -> Thêm giỏ -> Thanh toán -> Hoàn tất) & kênh Marketing.
   */
  async getFunnelAndChannels(filters: ResolvedHtxAnalyticsFilters): Promise<{
    steps: FunnelStepItem[];
    channels: ChannelBreakdownItem[];
  }> {
    const { clauses, params } = this.buildHtxTrafficWhere(filters);
    const whereSql = clauses.join(' AND ');

    const funnelSql = `
      WITH htx_sessions AS (
        SELECT DISTINCT te.session_id
        FROM traffic_events te
        WHERE ${whereSql}
      ),
      direct_counts AS (
        SELECT
          COUNT(CASE WHEN te.event_type IN ('PRODUCT_VIEW', 'STORY_PRODUCT_CLICK', 'COLLECTION_PRODUCT_CLICK') THEN 1 END)::int AS "viewEvents",
          COUNT(DISTINCT CASE WHEN te.event_type IN ('PRODUCT_VIEW', 'STORY_PRODUCT_CLICK', 'COLLECTION_PRODUCT_CLICK') THEN te.session_id END)::int AS "viewSessions",
          COUNT(CASE WHEN te.event_type = 'ADD_TO_CART' THEN 1 END)::int AS "cartEvents",
          COUNT(DISTINCT CASE WHEN te.event_type = 'ADD_TO_CART' THEN te.session_id END)::int AS "cartSessions"
        FROM traffic_events te
        WHERE ${whereSql}
      ),
      session_checkout AS (
        SELECT
          COUNT(CASE WHEN te2.event_type = 'CHECKOUT_START' THEN 1 END)::int AS "checkoutEvents",
          COUNT(DISTINCT CASE WHEN te2.event_type = 'CHECKOUT_START' THEN te2.session_id END)::int AS "checkoutSessions",
          COUNT(CASE WHEN te2.event_type = 'ORDER_COMPLETE' THEN 1 END)::int AS "orderEvents",
          COUNT(DISTINCT CASE WHEN te2.event_type = 'ORDER_COMPLETE' THEN te2.session_id END)::int AS "orderSessions"
        FROM traffic_events te2
        INNER JOIN htx_sessions hs ON hs.session_id = te2.session_id
        WHERE te2.occurred_at >= $2
          AND te2.occurred_at <= $3
          AND te2.event_type IN ('CHECKOUT_START', 'ORDER_COMPLETE')
      )
      SELECT * FROM direct_counts CROSS JOIN session_checkout
    `;

    const channelSql = `
      SELECT
        CASE
          WHEN te.event_type IN ('STORY_VIEW', 'STORY_PRODUCT_CLICK', 'STORY_COOP_CLICK')
            OR LOWER(COALESCE(te.utm_source, '')) = 'story' THEN 'STORY'
          WHEN te.event_type IN ('COLLECTION_VIEW', 'COLLECTION_PRODUCT_CLICK')
            OR LOWER(COALESCE(te.utm_source, '')) = 'collection' THEN 'COLLECTION'
          WHEN te.event_type = 'QR_SCAN'
            OR LOWER(COALESCE(te.utm_source, '')) = 'qr' THEN 'QR'
          WHEN te.event_type = 'SEARCH' THEN 'SEARCH'
          WHEN te.utm_source IS NULL THEN 'DIRECT'
          ELSE UPPER(te.utm_source)
        END AS channel,
        COUNT(*)::int AS "eventCount",
        COUNT(DISTINCT te.session_id)::int AS "sessionCount",
        COUNT(DISTINCT CASE
          WHEN te.event_type = 'ORDER_COMPLETE'
            OR EXISTS (
              SELECT 1 FROM traffic_events oc
              WHERE oc.session_id = te.session_id
                AND oc.event_type = 'ORDER_COMPLETE'
                AND oc.occurred_at >= $2
                AND oc.occurred_at <= $3
            )
          THEN te.session_id END)::int AS "orderCompleteCount"
      FROM traffic_events te
      WHERE ${whereSql}
      GROUP BY 1
      ORDER BY "eventCount" DESC
    `;

    const [funnelRows, channelRows] = await Promise.all([
      this.analyticsDb.query<Record<string, number>[]>(funnelSql, params),
      this.analyticsDb.query<Record<string, string | number>[]>(
        channelSql,
        params,
      ),
    ]);

    const fRow = funnelRows[0] ?? {};
    const rawSteps: Array<{
      step: FunnelStepItem['step'];
      label: string;
      sessionCount: number;
      eventCount: number;
    }> = [
      {
        step: 'PRODUCT_VIEW',
        label: 'Xem sản phẩm OCOP',
        sessionCount: Number(fRow.viewSessions ?? 0),
        eventCount: Number(fRow.viewEvents ?? 0),
      },
      {
        step: 'ADD_TO_CART',
        label: 'Thêm vào giỏ sỉ',
        sessionCount: Number(fRow.cartSessions ?? 0),
        eventCount: Number(fRow.cartEvents ?? 0),
      },
      {
        step: 'CHECKOUT_START',
        label: 'Bắt đầu đặt hàng',
        sessionCount: Number(fRow.checkoutSessions ?? 0),
        eventCount: Number(fRow.checkoutEvents ?? 0),
      },
      {
        step: 'ORDER_COMPLETE',
        label: 'Hoàn tất đặt hàng',
        sessionCount: Number(fRow.orderSessions ?? 0),
        eventCount: Number(fRow.orderEvents ?? 0),
      },
    ];

    const topSessions = rawSteps[0]?.sessionCount ?? 0;
    const steps: FunnelStepItem[] = [];
    for (let i = 0; i < rawSteps.length; i += 1) {
      const curr = rawSteps[i];
      const prevSessions = i === 0 ? curr.sessionCount : steps[i - 1].sessionCount;
      steps.push({
        ...curr,
        conversionFromPrev:
          prevSessions > 0
            ? Math.round((curr.sessionCount / prevSessions) * 10000) / 100
            : 0,
        conversionFromTop:
          topSessions > 0
            ? Math.round((curr.sessionCount / topSessions) * 10000) / 100
            : 0,
      });
    }

    const channelLabels: Record<string, string> = {
      STORY: 'Storytelling vùng miền',
      COLLECTION: 'Bộ sưu tập lễ hội',
      QR: 'Quét mã QR truy xuất',
      SEARCH: 'Tìm kiếm nội bộ',
      DIRECT: 'Truy cập trực tiếp',
    };

    const channels: ChannelBreakdownItem[] = channelRows.map((row) => {
      const code = String(row.channel);
      return {
        channel: code,
        label: channelLabels[code] ?? `UTM: ${code}`,
        eventCount: Number(row.eventCount ?? 0),
        sessionCount: Number(row.sessionCount ?? 0),
        orderCompleteCount: Number(row.orderCompleteCount ?? 0),
      };
    });

    return { steps, channels };
  }
}
