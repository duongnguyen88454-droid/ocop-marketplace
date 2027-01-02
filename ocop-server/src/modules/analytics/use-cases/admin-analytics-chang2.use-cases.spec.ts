import { BadRequestException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { AdminAnalyticsController } from '../admin-analytics.controller.js';
import { AdminCommerceAnalyticsRepository } from '../repositories/admin-commerce-analytics.repository.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { AdminAnalyticsContextService } from '../services/admin-analytics-context.service.js';
import { GetAdminAnalyticsDrillDownUseCase } from '../use-cases/get-admin-analytics-drill-down.use-case.js';
import { GetAdminAnalyticsOverviewUseCase } from '../use-cases/get-admin-analytics-overview.use-case.js';
import { GetAdminAnalyticsProvincesUseCase } from '../use-cases/get-admin-analytics-provinces.use-case.js';
import { GetAdminAnalyticsSecurityAlertsUseCase } from '../use-cases/get-admin-analytics-security-alerts.use-case.js';
import {
  matchProvinceCodeFromAddress,
  resolveAnalyticsFilters,
} from '../utils/analytics-filter.util.js';

describe('Chặng 2 Dashboard: Admin BI Analytics (2-DB Dual Query & Security Monitor)', () => {
  it('kiểm tra AdminAnalyticsController gắn @Roles(Role.ADMIN)', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, AdminAnalyticsController)).toEqual([
      Role.ADMIN,
    ]);
  });

  it('resolveAnalyticsFilters & matchProvinceCodeFromAddress: chuẩn hóa khoảng ngày UTC+7 và suy đoán đúng 34 mã tỉnh V2', () => {
    const resolved = resolveAnalyticsFilters({
      from: '2026-12-01',
      to: '2026-12-31',
      provinceCode: '68',
      ocopStar: '5',
    });
    expect(resolved.range.fromDate).toBe('2026-12-01');
    expect(resolved.range.toDate).toBe('2026-12-31');
    expect(resolved.ocopStar).toBe(5);

    expect(() =>
      resolveAnalyticsFilters({ from: '2027-01-10', to: '2027-01-01' }),
    ).toThrow(BadRequestException);

    expect(matchProvinceCodeFromAddress('123 Lê Lợi, Q.1, TP.HCM')).toBe('79');
    expect(
      matchProvinceCodeFromAddress('Phường 2, TP Đà Lạt, Tỉnh Lâm Đồng'),
    ).toBe('68');
    expect(matchProvinceCodeFromAddress('Quận Hoàn Kiếm, Hà Nội')).toBe('01');
  });

  it('AdminAnalyticsContextService & GetAdminAnalyticsOverviewUseCase: lọc chéo channel qua order_id từ ocop_analytics sang neondb', async () => {
    const commerceQuery = vi
      .fn()
      .mockResolvedValueOnce([
        {
          gmv: '5000000',
          platformFee: '225000',
          escrowHeldAmount: '3000000',
          paidOrderCount: 2,
          subOrderCount: 3,
          cancelledSubOrderCount: 1,
          overdueConfirmCount: 0,
        },
      ])
      .mockResolvedValueOnce([{ cnt: 1 }])
      .mockResolvedValueOnce([{ cnt: 2, amt: '400000' }])
      .mockResolvedValueOnce([{ cnt: 1, amt: '1500000' }]);

    const trafficQuery = vi
      .fn()
      // 1. findOrderIdsByChannelFilter
      .mockResolvedValueOnce([{ orderId: 'ord-qr-1' }])
      // 2. getTrafficOverview agg
      .mockResolvedValueOnce([
        {
          pageViews: 120,
          uniqueVisitors: 45,
          sessions: 50,
          orderCompleteEvents: 5,
        },
      ])
      // 3. botCountSql
      .mockResolvedValueOnce([{ cnt: 2 }]);

    const commerceRepo = new AdminCommerceAnalyticsRepository({
      query: commerceQuery,
    } as unknown as DataSource);
    const trafficRepo = new AdminTrafficAnalyticsRepository({
      query: trafficQuery,
    } as unknown as DataSource);
    const ctxService = new AdminAnalyticsContextService(trafficRepo, commerceRepo);

    const overviewUseCase = new GetAdminAnalyticsOverviewUseCase(
      ctxService,
      commerceRepo,
      trafficRepo,
    );

    const res = await overviewUseCase.execute({
      from: '2026-12-01',
      to: '2026-12-31',
      channel: 'QR',
    });

    expect(res.kpis).toMatchObject({
      gmv: 5_000_000,
      platformFee: 225_000,
      paidOrderCount: 2,
      avgOrderValue: 2_500_000,
      cancelRate: 33.33,
      openDisputeCount: 1,
      pendingRefundAmount: 400_000,
      pendingPayoutAmount: 1_500_000,
      pageViews: 120,
      sessionConversionRate: 10,
      suspiciousTrafficSessions: 2,
    });
    // Xác nhận orderIdsFilter được truyền vào SQL của commerceDb
    expect(commerceQuery.mock.calls[0][1]).toContainEqual(['ord-qr-1']);
  });

  it('AdminCommerceAnalyticsRepository.getCooperativeScatterMetrics: tính đúng 4 góc phần tư HTX (LEADER / POTENTIAL / QUALITY_RISK / NEEDS_BOOST)', async () => {
    const commerceQuery = vi
      .fn()
      // to_regclass('public.reviews')
      .mockResolvedValueOnce([{ tbl: 'reviews' }])
      // approved coops
      .mockResolvedValueOnce([
        {
          coopId: 'coop-1',
          cooperativeName: 'HTX Dẫn Đầu',
          provinceCode: '68',
          productCount: 5,
        },
        {
          coopId: 'coop-2',
          cooperativeName: 'HTX Cần Cải Thiện',
          provinceCode: '15',
          productCount: 2,
        },
      ])
      // order agg
      .mockResolvedValueOnce([
        {
          coopId: 'coop-1',
          revenue: '10000000',
          orderCount: 10,
          cancelledCount: 0,
          disputeCount: 0,
        },
        {
          coopId: 'coop-2',
          revenue: '2000000',
          orderCount: 4,
          cancelledCount: 1,
          disputeCount: 1,
        },
      ])
      // review agg
      .mockResolvedValueOnce([
        {
          coopId: 'coop-1',
          reviewCount: 10,
          fiveStarCount: 9,
          avgRating: '4.9',
        },
        {
          coopId: 'coop-2',
          reviewCount: 5,
          fiveStarCount: 1,
          avgRating: '3.0',
        },
      ]);

    const commerceRepo = new AdminCommerceAnalyticsRepository({
      query: commerceQuery,
    } as unknown as DataSource);

    const res = await commerceRepo.getCooperativeScatterMetrics(
      resolveAnalyticsFilters({ from: '2026-12-01', to: '2026-12-31' }),
    );

    expect(res.thresholds).toEqual({
      avgRevenue: 6_000_000,
      avgFiveStarRate: 55,
    });
    expect(res.items[0]).toMatchObject({
      coopId: 'coop-1',
      fiveStarRate: 90,
      cleanOrderRate: 100,
      quadrant: 'LEADER',
    });
    expect(res.items[1]).toMatchObject({
      coopId: 'coop-2',
      fiveStarRate: 20,
      cleanOrderRate: 50,
      quadrant: 'NEEDS_BOOST',
    });
  });

  it('GetAdminAnalyticsProvincesUseCase: phủ đủ 34 tỉnh V2 cho góc nhìn traffic và supply', async () => {
    const trafficQuery = vi.fn().mockResolvedValueOnce([
      { provinceCode: '79', events: 250, orderCount: 12, uniqueVisitors: 80 },
      { provinceCode: '1', events: 100, orderCount: 4, uniqueVisitors: 30 },
    ]);
    const trafficRepo = new AdminTrafficAnalyticsRepository({
      query: trafficQuery,
    } as unknown as DataSource);
    const commerceRepo = new AdminCommerceAnalyticsRepository(
      {} as DataSource,
    );
    const ctxService = new AdminAnalyticsContextService(trafficRepo, commerceRepo);

    const provincesUseCase = new GetAdminAnalyticsProvincesUseCase(
      ctxService,
      commerceRepo,
      trafficRepo,
    );

    const res = await provincesUseCase.execute({
      metric: 'traffic',
      from: '2026-12-01',
      to: '2026-12-31',
    });

    expect(res.items).toHaveLength(34);
    expect(res.maxValue).toBe(250);
    expect(
      res.items.find((i) => i.provinceCode === '01'),
    ).toMatchObject({
      value: 100,
      orderCount: 4,
      secondaryCount: 30,
    });
    expect(
      res.items.find((i) => i.provinceCode === '79')?.value,
    ).toBe(250);
  });

  it('AdminTrafficAnalyticsRepository.getFunnelAndChannels & SecurityAlerts + DrillDown routing', async () => {
    const trafficQuery = vi
      .fn()
      // funnelSql
      .mockResolvedValueOnce([
        { step: 'PAGE_VIEW', eventCount: 500, sessionCount: 200 },
        { step: 'PRODUCT_VIEW', eventCount: 300, sessionCount: 120 },
        { step: 'ADD_TO_CART', eventCount: 80, sessionCount: 40 },
        { step: 'CHECKOUT_START', eventCount: 30, sessionCount: 20 },
        { step: 'ORDER_COMPLETE', eventCount: 12, sessionCount: 10 },
      ])
      // channelSql
      .mockResolvedValueOnce([
        {
          channel: 'QR',
          eventCount: 45,
          sessionCount: 30,
          orderCompleteCount: 6,
        },
        {
          channel: 'STORY',
          eventCount: 60,
          sessionCount: 40,
          orderCompleteCount: 4,
        },
      ]);

    const trafficRepo = new AdminTrafficAnalyticsRepository({
      query: trafficQuery,
    } as unknown as DataSource);
    const funnel = await trafficRepo.getFunnelAndChannels(
      resolveAnalyticsFilters({ from: '2026-12-01', to: '2026-12-31' }),
    );

    expect(funnel.steps).toHaveLength(5);
    expect(funnel.steps[1]).toMatchObject({
      step: 'PRODUCT_VIEW',
      conversionFromPrev: 60,
      conversionFromTop: 60,
    });
    expect(funnel.steps[4]).toMatchObject({
      step: 'ORDER_COMPLETE',
      conversionFromPrev: 50,
      conversionFromTop: 5,
    });
    expect(funnel.channels[0].label).toBe('Quét mã QR truy xuất');

    // Kiểm tra GetAdminAnalyticsSecurityAlertsUseCase gộp cảnh báo 2 DB
    const commerceAlertsRepo = new AdminCommerceAnalyticsRepository({
      query: vi
        .fn()
        .mockResolvedValueOnce([
          {
            bucketDate: '2026-12-20',
            paidCount: 8,
            failedCount: 1,
            expiredCount: 1,
            overpaymentCount: 0,
          },
        ])
        .mockResolvedValueOnce([
          {
            coopId: 'coop-risk',
            cooperativeName: 'HTX Hủy Nhiều',
            provinceCode: '14',
            totalSubOrders: 5,
            cancelledCount: 2,
            topReason: 'Hết hàng mùa vụ',
          },
        ])
        .mockResolvedValueOnce([
          {
            identifier: 'buyer@ocop.vn',
            ipCount: 4,
            attemptCount: 6,
            latestIp: '14.161.2.9',
            lastSeenAt: '2026-12-20T10:00:00.000Z',
          },
        ]),
    } as unknown as DataSource);

    const trafficAlertsRepo = new AdminTrafficAnalyticsRepository({
      query: vi
        .fn()
        .mockResolvedValueOnce([
          {
            visitorId: 'bot-visitor-1',
            sessionId: 'sess-bot',
            peakPerMinute: 48,
            totalEvents: 120,
            targetPath: '/products/1',
            lastSeenAt: '2026-12-20T11:00:00.000Z',
          },
        ])
        .mockResolvedValueOnce([
          {
            identifier: 'hacker@test.vn',
            ipCount: 2,
            attemptCount: 9,
            latestIp: '103.1.2.3',
            lastSeenAt: '2026-12-20T11:05:00.000Z',
          },
        ]),
    } as unknown as DataSource);

    const secUseCase = new GetAdminAnalyticsSecurityAlertsUseCase(
      new AdminAnalyticsContextService(trafficAlertsRepo, commerceAlertsRepo),
      commerceAlertsRepo,
      trafficAlertsRepo,
    );
    const secRes = await secUseCase.execute({
      from: '2026-12-01',
      to: '2026-12-31',
    });

    expect(secRes.paymentSummary.errorRate).toBe(20); // 2/10 = 20%
    expect(secRes.highCancelCooperatives).toHaveLength(1);
    expect(secRes.botTrafficAlerts[0].peakPerMinute).toBe(48);
    expect(secRes.loginAnomalyAlerts).toHaveLength(2);

    // Kiểm tra DrillDown routing tới trafficRepo khi alertCategory = 'bot_traffic'
    const botDrillTraffic = new AdminTrafficAnalyticsRepository({
      query: vi
        .fn()
        .mockResolvedValueOnce([{ total: 1 }])
        .mockResolvedValueOnce([
          {
            visitorId: 'bot-visitor-1',
            sessionId: 'sess-bot',
            eventCount: 48,
            path: '/products/1',
            occurredAt: '2026-12-20T11:00:00.000Z',
          },
        ]),
    } as unknown as DataSource);
    const drillUseCase = new GetAdminAnalyticsDrillDownUseCase(
      new AdminAnalyticsContextService(botDrillTraffic, commerceAlertsRepo),
      commerceAlertsRepo,
      botDrillTraffic,
    );
    const drillRes = await drillUseCase.execute({
      type: 'security',
      alertCategory: 'bot_traffic',
      from: '2026-12-01',
      to: '2026-12-31',
      page: 1,
      limit: 10,
    });
    expect(drillRes.total).toBe(1);
    expect(drillRes.items[0]).toMatchObject({
      category: 'bot_traffic',
      severity: 'HIGH',
    });
  });
});
