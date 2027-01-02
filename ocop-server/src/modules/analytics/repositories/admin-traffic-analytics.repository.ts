import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  normalizeProvinceCodeV2,
  VIETNAM_PROVINCES_V2,
} from '../../../common/constants/vietnam-provinces.constant.js';
import { ANALYTICS_DB_CONNECTION } from '../../../config/analytics-database.config.js';
import type { AdminAnalyticsDrillDownQueryDto } from '../dto/admin-analytics-filter.query.dto.js';
import type {
  TrafficOverviewMetrics,
  AdminDrillDownSecurityRow,
  AdminProvinceMetricItem,
  BotTrafficAlertItem,
  ChannelBreakdownItem,
  FunnelStepItem,
  LoginAnomalyAlertItem,
  ResolvedAdminAnalyticsFilters,
} from '../interfaces/admin-analytics.interface.js';
import { resolveTargetProvinceCodes } from '../utils/analytics-filter.util.js';



const BOT_BURST_THRESHOLD_PER_MINUTE = 20;

/**
 * Repository truy vấn tổng hợp cho Admin BI Dashboard từ CSDL Analytics tách riêng (`ocop_analytics`).
 * Không JOIN xuyên DB sang `neondb`; chỉ trả số liệu đã tổng hợp sẵn bằng SQL.
 */
@Injectable()
export class AdminTrafficAnalyticsRepository {
  constructor(
    @InjectDataSource(ANALYTICS_DB_CONNECTION)
    private readonly analyticsDb: DataSource,
  ) {}

  private buildChannelCondition(
    channelNormalized: string,
    params: unknown[],
    alias = 'te',
  ): string {
    switch (channelNormalized) {
      case 'STORY':
        return `(${alias}.event_type IN ('STORY_VIEW', 'STORY_PRODUCT_CLICK', 'STORY_COOP_CLICK') OR LOWER(COALESCE(${alias}.utm_source, '')) = 'story')`;
      case 'COLLECTION':
        return `(${alias}.event_type IN ('COLLECTION_VIEW', 'COLLECTION_PRODUCT_CLICK') OR LOWER(COALESCE(${alias}.utm_source, '')) = 'collection')`;
      case 'QR':
        return `(${alias}.event_type = 'QR_SCAN' OR LOWER(COALESCE(${alias}.utm_source, '')) = 'qr')`;
      case 'SEARCH':
        return `${alias}.event_type = 'SEARCH'`;
      case 'DIRECT':
        return `(${alias}.utm_source IS NULL AND ${alias}.event_type NOT IN ('LOGIN_SUCCESS', 'LOGIN_FAILED'))`;
      default:
        params.push(channelNormalized.toLowerCase());
        return `LOWER(COALESCE(${alias}.utm_source, '')) = $${params.length}`;
    }
  }

  private buildTrafficWhere(
    filters: ResolvedAdminAnalyticsFilters,
    alias = 'te',
    includeSecurityEvents = false,
  ): { clauses: string[]; params: unknown[] } {
    const clauses: string[] = [
      `${alias}.occurred_at >= $1`,
      `${alias}.occurred_at <= $2`,
    ];
    const params: unknown[] = [filters.range.startAt, filters.range.endAt];

    if (!includeSecurityEvents) {
      clauses.push(
        `${alias}.event_type NOT IN ('LOGIN_SUCCESS', 'LOGIN_FAILED')`,
      );
    }

    const provinces = resolveTargetProvinceCodes(
      filters.region,
      filters.provinceCode,
    );
    if (provinces && provinces.length > 0) {
      const expanded = Array.from(
        new Set(provinces.flatMap((c) => [c, String(Number(c))])),
      );
      params.push(expanded);
      clauses.push(`${alias}.province_code = ANY($${params.length})`);
    }

    if (filters.coopId) {
      params.push(filters.coopId);
      clauses.push(`${alias}.coop_id = $${params.length}`);
    }

    // Giữ toàn bộ các bước phễu trong phiên có tương tác với sản phẩm được chọn.
    if (filters.productIds) {
      params.push(filters.productIds);
      clauses.push(`EXISTS (SELECT 1 FROM traffic_events detail
        WHERE detail.session_id = ${alias}.session_id
          AND detail.occurred_at BETWEEN $1 AND $2
          AND detail.product_id = ANY($${params.length}::uuid[]))`);
    }

    if (filters.channelNormalized) {
      clauses.push(
        this.buildChannelCondition(filters.channelNormalized, params, alias),
      );
    }

    return { clauses, params };
  }

  /**
   * Lấy danh sách `order_id` xuất phát từ kênh marketing đang lọc (hỗ trợ Cross-filtering sang `neondb`).
   */
  async findOrderIdsByChannelFilter(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<string[] | undefined> {
    if (!filters.channelNormalized) {
      return undefined;
    }

    const params: unknown[] = [filters.range.startAt, filters.range.endAt];
    const channelSql = this.buildChannelCondition(
      filters.channelNormalized,
      params,
      'te1',
    );
    const sql = `
      SELECT DISTINCT te2.order_id AS "orderId"
      FROM traffic_events te2
      WHERE te2.order_id IS NOT NULL
        AND te2.occurred_at >= $1
        AND te2.occurred_at <= $2
        AND EXISTS (
          SELECT 1 FROM traffic_events te1
          WHERE te1.session_id = te2.session_id
            AND te1.occurred_at >= $1
            AND te1.occurred_at <= $2
            AND ${channelSql}
        )
    `;

    const rows = await this.analyticsDb.query<{ orderId: string }[]>(
      sql,
      params,
    );
    return rows.map((r) => String(r.orderId));
  }

  /**
   * 1. KPI traffic tổng quan & số phiên nghi vấn bot/click ảo trên `ocop_analytics`.
   */
  async getTrafficOverview(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<TrafficOverviewMetrics> {
    const { clauses, params } = this.buildTrafficWhere(filters);
    const sql = `
      SELECT
        COUNT(CASE WHEN te.event_type = 'PAGE_VIEW' THEN 1 END)::int AS "pageViews",
        COUNT(DISTINCT te.visitor_id)::int AS "uniqueVisitors",
        COUNT(DISTINCT te.session_id)::int AS sessions,
        COUNT(DISTINCT CASE WHEN te.event_type = 'ORDER_COMPLETE' THEN te.session_id END)::int AS "orderCompleteEvents"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
    `;

    const botParams = [...params, BOT_BURST_THRESHOLD_PER_MINUTE];
    const botCountSql = `
      SELECT COUNT(DISTINCT sub."sessionId")::int AS cnt
      FROM (
        SELECT te.session_id AS "sessionId", DATE_TRUNC('minute', te.occurred_at) AS min_bucket
        FROM traffic_events te
        WHERE ${clauses.join(' AND ')}
        GROUP BY te.session_id, DATE_TRUNC('minute', te.occurred_at)
        HAVING COUNT(*) >= $${botParams.length}
      ) sub
    `;

    const [aggRows, botRows] = await Promise.all([
      this.analyticsDb.query<Record<string, number>[]>(sql, params),
      this.analyticsDb.query<{ cnt: number }[]>(botCountSql, botParams),
    ]);

    const row = aggRows[0] ?? {};
    const sessions = Number(row.sessions ?? 0);
    const orderCompleteEvents = Number(row.orderCompleteEvents ?? 0);

    return {
      pageViews: Number(row.pageViews ?? 0),
      uniqueVisitors: Number(row.uniqueVisitors ?? 0),
      sessions,
      orderCompleteEvents,
      sessionConversionRate:
        sessions > 0
          ? Math.round((orderCompleteEvents / sessions) * 10000) / 100
          : 0,
      suspiciousTrafficSessions: Number(botRows[0]?.cnt ?? 0),
    };
  }

  /**
   * 2. Bản đồ 34 tỉnh/thành theo sức quan tâm (`traffic_events.province_code`).
   */
  async getProvinceTrafficMetrics(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<AdminProvinceMetricItem[]> {
    const { clauses, params } = this.buildTrafficWhere(filters);
    const sql = `
      SELECT
        te.province_code AS "provinceCode",
        COUNT(*)::int AS events,
        COUNT(DISTINCT CASE WHEN te.event_type = 'ORDER_COMPLETE' THEN te.order_id END)::int AS "orderCount",
        COUNT(DISTINCT te.visitor_id)::int AS "uniqueVisitors"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
        AND te.province_code IS NOT NULL
      GROUP BY te.province_code
    `;

    const rows =
      await this.analyticsDb.query<Record<string, string | number>[]>(
        sql,
        params,
      );

    const byCode = new Map<
      string,
      { value: number; orderCount: number; secondaryCount: number }
    >();
    for (const row of rows) {
      const normalized = normalizeProvinceCodeV2(row.provinceCode);
      if (typeof normalized !== 'string') continue;
      const curr = byCode.get(normalized) ?? {
        value: 0,
        orderCount: 0,
        secondaryCount: 0,
      };
      curr.value += Number(row.events ?? 0);
      curr.orderCount += Number(row.orderCount ?? 0);
      curr.secondaryCount += Number(row.uniqueVisitors ?? 0);
      byCode.set(normalized, curr);
    }

    const targetCodes = resolveTargetProvinceCodes(
      filters.region,
      filters.provinceCode,
    );
    const provinceList = targetCodes
      ? VIETNAM_PROVINCES_V2.filter((p) => targetCodes.includes(p.code))
      : VIETNAM_PROVINCES_V2;

    return provinceList.map((province) => {
      const item = byCode.get(province.code);
      return {
        provinceCode: province.code,
        provinceName: province.name,
        region: province.region,
        value: item?.value ?? 0,
        orderCount: item?.orderCount ?? 0,
        secondaryCount: item?.secondaryCount ?? 0,
      };
    });
  }

  /**
   * 3. Phễu chuyển đổi 5 tầng theo `session_id` và phân bổ nguồn Marketing (`Story / Collection / QR / Search / Direct`).
   */
  async getFunnelAndChannels(filters: ResolvedAdminAnalyticsFilters): Promise<{
    steps: FunnelStepItem[];
    channels: ChannelBreakdownItem[];
  }> {
    const { clauses, params } = this.buildTrafficWhere(filters);
    const funnelDefs: Array<{
      step: FunnelStepItem['step'];
      label: string;
    }> = [
      { step: 'PAGE_VIEW', label: 'Truy cập trang' },
      { step: 'PRODUCT_VIEW', label: 'Xem sản phẩm OCOP' },
      { step: 'ADD_TO_CART', label: 'Thêm vào giỏ sỉ' },
      { step: 'CHECKOUT_START', label: 'Bắt đầu đặt hàng' },
      { step: 'ORDER_COMPLETE', label: 'Hoàn tất đặt hàng' },
    ];

    const funnelSql = `
      SELECT
        te.event_type AS step,
        COUNT(*)::int AS "eventCount",
        COUNT(DISTINCT te.session_id)::int AS "sessionCount"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
        AND te.event_type = ANY($${params.length + 1})
      GROUP BY te.event_type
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
        COUNT(DISTINCT CASE WHEN te.event_type = 'ORDER_COMPLETE' THEN te.session_id END)::int AS "orderCompleteCount"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
      GROUP BY 1
      ORDER BY "eventCount" DESC
    `;

    const [funnelRows, channelRows] = await Promise.all([
      this.analyticsDb.query<Record<string, string | number>[]>(funnelSql, [
        ...params,
        funnelDefs.map((f) => f.step),
      ]),
      this.analyticsDb.query<Record<string, string | number>[]>(
        channelSql,
        params,
      ),
    ]);

    const funnelMap = new Map(funnelRows.map((r) => [String(r.step), r]));
    const topSessions = Number(funnelMap.get('PAGE_VIEW')?.sessionCount ?? 0);

    const steps: FunnelStepItem[] = [];
    for (let i = 0; i < funnelDefs.length; i += 1) {
      const def = funnelDefs[i];
      const row = funnelMap.get(def.step);
      const sessionCount = Number(row?.sessionCount ?? 0);
      const eventCount = Number(row?.eventCount ?? 0);
      const prevSessions = i === 0 ? sessionCount : steps[i - 1].sessionCount;

      steps.push({
        step: def.step,
        label: def.label,
        sessionCount,
        eventCount,
        conversionFromPrev:
          prevSessions > 0
            ? Math.round((sessionCount / prevSessions) * 10000) / 100
            : 0,
        conversionFromTop:
          topSessions > 0
            ? Math.round((sessionCount / topSessions) * 10000) / 100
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

  /**
   * 4. Giám sát click ảo / bot burst và brute-force đăng nhập (`LOGIN_FAILED`) trên `ocop_analytics`.
   */
  async getSecurityTrafficAlerts(
    filters: ResolvedAdminAnalyticsFilters,
  ): Promise<{
    botTrafficAlerts: BotTrafficAlertItem[];
    loginFailedAlerts: LoginAnomalyAlertItem[];
  }> {
    const { clauses, params } = this.buildTrafficWhere(filters);
    const botParams = [...params, BOT_BURST_THRESHOLD_PER_MINUTE];
    const botSql = `
      SELECT
        m."visitorId",
        MAX(m."sessionId") AS "sessionId",
        MAX(m.minute_count)::int AS "peakPerMinute",
        SUM(m.minute_count)::int AS "totalEvents",
        MAX(m."targetPath") AS "targetPath",
        MAX(m."lastSeenAt") AS "lastSeenAt"
      FROM (
        SELECT
          te.visitor_id AS "visitorId",
          te.session_id AS "sessionId",
          DATE_TRUNC('minute', te.occurred_at) AS min_bucket,
          COUNT(*)::int AS minute_count,
          MAX(te.path) AS "targetPath",
          MAX(te.occurred_at) AS "lastSeenAt"
        FROM traffic_events te
        WHERE ${clauses.join(' AND ')}
        GROUP BY te.visitor_id, te.session_id, DATE_TRUNC('minute', te.occurred_at)
        HAVING COUNT(*) >= $${botParams.length}
      ) m
      GROUP BY m."visitorId"
      ORDER BY "peakPerMinute" DESC, "totalEvents" DESC
      LIMIT 10
    `;

    const loginSql = `
      SELECT
        COALESCE(te.metadata->>'email', te.visitor_id) AS identifier,
        COUNT(DISTINCT COALESCE(te.metadata->>'ipAddress', te.visitor_id))::int AS "ipCount",
        COUNT(*)::int AS "attemptCount",
        MAX(te.metadata->>'ipAddress') AS "latestIp",
        MAX(te.occurred_at) AS "lastSeenAt"
      FROM traffic_events te
      WHERE te.occurred_at >= $1
        AND te.occurred_at <= $2
        AND te.event_type = 'LOGIN_FAILED'
      GROUP BY 1
      HAVING COUNT(*) >= 5
      ORDER BY "attemptCount" DESC
      LIMIT 10
    `;

    const [botRows, loginRows] = await Promise.all([
      this.analyticsDb.query<Record<string, unknown>[]>(botSql, botParams),
      this.analyticsDb.query<Record<string, unknown>[]>(loginSql, [
        filters.range.startAt,
        filters.range.endAt,
      ]),
    ]);

    return {
      botTrafficAlerts: botRows.map((r) => ({
        visitorId: String(r.visitorId),
        sessionId: String(r.sessionId),
        peakPerMinute: Number(r.peakPerMinute ?? 0),
        totalEvents: Number(r.totalEvents ?? 0),
        targetPath: typeof r.targetPath === 'string' ? r.targetPath : '/',
        lastSeenAt: new Date(r.lastSeenAt as string | Date),
      })),
      loginFailedAlerts: loginRows.map((r) => ({
        source: 'LOGIN_FAILED_BURST',
        identifier: String(r.identifier),
        ipCount: Number(r.ipCount ?? 0),
        attemptCount: Number(r.attemptCount ?? 0),
        latestIp: typeof r.latestIp === 'string' ? r.latestIp : null,
        lastSeenAt: new Date(r.lastSeenAt as string | Date),
      })),
    };
  }

  /**
   * 5. Drill-down danh sách chi tiết click ảo hoặc đăng nhập bất thường phân trang.
   */
  async getDrillDownSecurityLogs(
    filters: ResolvedAdminAnalyticsFilters,
    query: AdminAnalyticsDrillDownQueryDto,
  ): Promise<{ total: number; items: AdminDrillDownSecurityRow[] }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const offset = (page - 1) * limit;

    if (query.alertCategory === 'login_anomaly') {
      const params: unknown[] = [filters.range.startAt, filters.range.endAt];
      const countSql = `
        SELECT COUNT(*)::int AS total
        FROM traffic_events te
        WHERE te.occurred_at >= $1 AND te.occurred_at <= $2
          AND te.event_type = 'LOGIN_FAILED'
      `;
      const dataSql = `
        SELECT
          te.id,
          te.occurred_at AS "occurredAt",
          COALESCE(te.metadata->>'email', 'unknown') AS email,
          COALESCE(te.metadata->>'ipAddress', 'unknown') AS ip,
          COALESCE(te.metadata->>'reason', 'LOGIN_FAILED') AS reason
        FROM traffic_events te
        WHERE te.occurred_at >= $1 AND te.occurred_at <= $2
          AND te.event_type = 'LOGIN_FAILED'
        ORDER BY te.occurred_at DESC
        LIMIT $3 OFFSET $4
      `;
      const [countRows, rows] = await Promise.all([
        this.analyticsDb.query<{ total: number }[]>(countSql, params),
        this.analyticsDb.query<Record<string, unknown>[]>(dataSql, [
          ...params,
          limit,
          offset,
        ]),
      ]);

      return {
        total: Number(countRows[0]?.total ?? 0),
        items: rows.map((r) => ({
          category: 'login_anomaly',
          title: `Đăng nhập thất bại: ${String(r.email)}`,
          detail: `IP: ${String(r.ip)} — Lý do: ${String(r.reason)}`,
          referenceId: String(r.id),
          severity: 'HIGH',
          occurredAt: new Date(r.occurredAt as string | Date),
        })),
      };
    }

    // Mặc định bot_traffic
    const { clauses, params } = this.buildTrafficWhere(filters);
    const botParams = [...params, BOT_BURST_THRESHOLD_PER_MINUTE];
    const countSql = `
      SELECT COUNT(*)::int AS total FROM (
        SELECT te.visitor_id, DATE_TRUNC('minute', te.occurred_at)
        FROM traffic_events te
        WHERE ${clauses.join(' AND ')}
        GROUP BY te.visitor_id, DATE_TRUNC('minute', te.occurred_at)
        HAVING COUNT(*) >= $${botParams.length}
      ) sub
    `;
    const dataSql = `
      SELECT
        te.visitor_id AS "visitorId",
        MAX(te.session_id) AS "sessionId",
        DATE_TRUNC('minute', te.occurred_at) AS "bucketMinute",
        COUNT(*)::int AS "eventCount",
        MAX(te.path) AS path,
        MAX(te.occurred_at) AS "occurredAt"
      FROM traffic_events te
      WHERE ${clauses.join(' AND ')}
      GROUP BY te.visitor_id, DATE_TRUNC('minute', te.occurred_at)
      HAVING COUNT(*) >= $${botParams.length}
      ORDER BY "bucketMinute" DESC, "eventCount" DESC
      LIMIT $${botParams.length + 1} OFFSET $${botParams.length + 2}
    `;

    const [countRows, rows] = await Promise.all([
      this.analyticsDb.query<{ total: number }[]>(countSql, botParams),
      this.analyticsDb.query<Record<string, unknown>[]>(dataSql, [
        ...botParams,
        limit,
        offset,
      ]),
    ]);

    return {
      total: Number(countRows[0]?.total ?? 0),
      items: rows.map((r) => ({
        category: 'bot_traffic',
        title: `Nghi vấn click ảo: ${String(r.visitorId)} (${Number(r.eventCount)} req/phút)`,
        detail: `Session: ${String(r.sessionId)} — Đường dẫn: ${String(r.path)}`,
        referenceId: String(r.sessionId),
        severity: Number(r.eventCount) >= 40 ? 'HIGH' : 'MEDIUM',
        occurredAt: new Date(r.occurredAt as string | Date),
      })),
    };
  }
}
