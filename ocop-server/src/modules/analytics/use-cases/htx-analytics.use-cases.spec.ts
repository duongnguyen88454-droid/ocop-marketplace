import { Reflector } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { HtxAnalyticsController } from '../htx-analytics.controller.js';
import { AdminTrafficAnalyticsRepository } from '../repositories/admin-traffic-analytics.repository.js';
import { HtxCommerceAnalyticsRepository } from '../repositories/htx-commerce-analytics.repository.js';
import { HtxTrafficAnalyticsRepository } from '../repositories/htx-traffic-analytics.repository.js';
import { HtxAnalyticsContextService } from '../services/htx-analytics-context.service.js';
import { GetHtxAnalyticsAlertsAndBatchesUseCase } from '../use-cases/get-htx-analytics-alerts-and-batches.use-case.js';
import { GetHtxAnalyticsFunnelAndDestinationsUseCase } from '../use-cases/get-htx-analytics-funnel-and-destinations.use-case.js';
import { GetHtxAnalyticsOverviewUseCase } from '../use-cases/get-htx-analytics-overview.use-case.js';
import { GetHtxAnalyticsProductsUseCase } from '../use-cases/get-htx-analytics-products.use-case.js';
import { GetHtxAnalyticsTimeSeriesUseCase } from '../use-cases/get-htx-analytics-time-series.use-case.js';

describe('Dashboard HTX Seller Analytics (Backend 2-DB Scoped by coopId)', () => {
  it('kiểm tra HtxAnalyticsController gắn @Roles(Role.HTX)', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, HtxAnalyticsController)).toEqual([
      Role.HTX,
    ]);
  });

  it('GetHtxAnalyticsOverviewUseCase: trộn KPI neondb và ocop_analytics đúng coopId và lọc kênh QR', async () => {
    const coopId = '11111111-1111-4111-8111-111111111111';
    const orderIdFromQr = '22222222-2222-4222-8222-222222222222';

    const commerceQuery = vi
      .fn()
      // hasReviewsTable
      .mockResolvedValueOnce([{ tbl: 'reviews' }])
      // cooperatives row
      .mockResolvedValueOnce([
        {
          cooperativeName: 'HTX Trà Xanh Tân Cương',
          walletBalance: '12500000',
          escrowBalance: '4500000',
        },
      ])
      // orderKpiSql
      .mockResolvedValueOnce([
        {
          grossRevenue: '20000000',
          platformFee: '1000000',
          netRevenue: '19000000',
          shippingFeeTotal: '350000',
          subOrderCount: 5,
          paidSubOrderCount: 4,
          pendingConfirmCount: 1,
          overdueConfirmCount: 0,
          shippingCount: 1,
          deliveredCount: 2,
          cancelledCount: 1,
        },
      ])
      // open disputes
      .mockResolvedValueOnce([{ cnt: 1 }])
      // stock & batches
      .mockResolvedValueOnce([
        {
          activeProductCount: 6,
          expiringBatchCount: 2,
          expiredStockBatchCount: 0,
          lowStockProductCount: 1,
        },
      ])
      // reviews
      .mockResolvedValueOnce([
        { reviewCount: 8, fiveStarCount: 7, avgRating: '4.88' },
      ]);

    const analyticsQuery = vi
      .fn()
      // findOrderIdsByChannelFilter
      .mockResolvedValueOnce([{ orderId: orderIdFromQr }])
      // getTrafficOverview
      .mockResolvedValueOnce([
        {
          productViews: 140,
          uniqueVisitors: 62,
          sessions: 80,
          addToCartEvents: 16,
          qrScanEvents: 25,
          orderCompleteEvents: 4,
        },
      ]);

    const commerceRepo = new HtxCommerceAnalyticsRepository({
      query: commerceQuery,
    } as unknown as DataSource);
    const adminTrafficRepo = new AdminTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);
    const htxTrafficRepo = new HtxTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);
    const contextService = new HtxAnalyticsContextService(adminTrafficRepo);
    const useCase = new GetHtxAnalyticsOverviewUseCase(
      contextService,
      commerceRepo,
      htxTrafficRepo,
    );

    const res = await useCase.execute(coopId, {
      from: '2027-01-01',
      to: '2027-01-10',
      channel: 'QR',
    });

    expect(res.coopId).toBe(coopId);
    expect(res.cooperativeName).toBe('HTX Trà Xanh Tân Cương');
    expect(res.kpis.netRevenue).toBe(19_000_000);
    expect(res.kpis.walletBalance).toBe(12_500_000);
    expect(res.kpis.expiringBatchCount).toBe(2);
    expect(res.kpis.qrScanEvents).toBe(25);
    expect(res.kpis.sessionConversionRate).toBe(5);
    expect(commerceQuery.mock.calls[2][1]).toContain(coopId);
  });

  it('GetHtxAnalyticsProductsUseCase: kết hợp doanh số, tồn kho FEFO và tỷ lệ thêm vào giỏ', async () => {
    const coopId = '11111111-1111-4111-8111-111111111111';
    const prodIdA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const prodIdB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

    const commerceQuery = vi
      .fn()
      .mockResolvedValueOnce([{ tbl: 'reviews' }])
      // products
      .mockResolvedValueOnce([
        {
          productId: prodIdA,
          productName: 'Trà Đinh OCOP 5 sao',
          ocopStar: 5,
          isPerishable: false,
          isActive: true,
        },
        {
          productId: prodIdB,
          productName: 'Hồng treo gió',
          ocopStar: 4,
          isPerishable: true,
          isActive: true,
        },
      ])
      // sales
      .mockResolvedValueOnce([
        {
          productId: prodIdA,
          revenueInPeriod: '8500000',
          unitsSoldInPeriod: 30,
          orderCount: 3,
        },
      ])
      // batches
      .mockResolvedValueOnce([
        {
          productId: prodIdA,
          availableStock: 120,
          nearestExpiryDate: '2027-06-01',
          expiringSoonQty: 0,
        },
        {
          productId: prodIdB,
          availableStock: 15,
          nearestExpiryDate: '2027-01-05',
          expiringSoonQty: 15,
        },
      ])
      // reviews
      .mockResolvedValueOnce([
        {
          productId: prodIdA,
          reviewCount: 4,
          fiveStarCount: 4,
          avgRating: '5.0',
        },
      ]);

    const analyticsQuery = vi.fn().mockResolvedValueOnce([
      { productId: prodIdA, productViews: 100, addToCartCount: 25 },
      { productId: prodIdB, productViews: 40, addToCartCount: 4 },
    ]);

    const commerceRepo = new HtxCommerceAnalyticsRepository({
      query: commerceQuery,
    } as unknown as DataSource);
    const adminTrafficRepo = new AdminTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);
    const htxTrafficRepo = new HtxTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);

    const useCase = new GetHtxAnalyticsProductsUseCase(
      new HtxAnalyticsContextService(adminTrafficRepo),
      commerceRepo,
      htxTrafficRepo,
    );

    const result = await useCase.execute(coopId, {});
    expect(result.items).toHaveLength(2);
    expect(result.items[0].productId).toBe(prodIdA);
    expect(result.items[0].viewToCartRate).toBe(25);
    expect(result.items[1].expiringSoonQty).toBe(15);
  });

  it('GetHtxAnalyticsTimeSeriesUseCase & GetHtxAnalyticsFunnelAndDestinationsUseCase: gom tỉnh mua sỉ & phễu', async () => {
    const coopId = '11111111-1111-4111-8111-111111111111';
    const commerceQuery = vi
      .fn()
      // time-series
      .mockResolvedValueOnce([
        {
          bucketDate: '2027-01-01',
          grossRevenue: '5000000',
          platformFee: '250000',
          netRevenue: '4750000',
          subOrderCount: 2,
          cancelledCount: 0,
        },
      ])
      // destinations
      .mockResolvedValueOnce([
        { shippingAddress: 'Quận 1, TP.HCM', subTotal: 3000000 },
        { shippingAddress: 'Ba Đình, Hà Nội', subTotal: 2000000 },
      ]);

    const analyticsQuery = vi
      .fn()
      .mockResolvedValueOnce([
        {
          viewEvents: 50,
          viewSessions: 40,
          cartEvents: 10,
          cartSessions: 8,
          checkoutEvents: 4,
          checkoutSessions: 4,
          orderEvents: 2,
          orderSessions: 2,
        },
      ])
      .mockResolvedValueOnce([
        {
          channel: 'QR',
          eventCount: 20,
          sessionCount: 15,
          orderCompleteCount: 2,
        },
      ]);

    const commerceRepo = new HtxCommerceAnalyticsRepository({
      query: commerceQuery,
    } as unknown as DataSource);
    const adminTrafficRepo = new AdminTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);
    const htxTrafficRepo = new HtxTrafficAnalyticsRepository({
      query: analyticsQuery,
    } as unknown as DataSource);
    const contextService = new HtxAnalyticsContextService(adminTrafficRepo);

    const tsRes = await new GetHtxAnalyticsTimeSeriesUseCase(
      contextService,
      commerceRepo,
    ).execute(coopId, { granularity: 'day' });
    expect(tsRes.series[0].netRevenue).toBe(4_750_000);

    const funnelRes = await new GetHtxAnalyticsFunnelAndDestinationsUseCase(
      contextService,
      commerceRepo,
      htxTrafficRepo,
    ).execute(coopId, {});
    expect(funnelRes.steps).toHaveLength(4);
    expect(funnelRes.steps[3].conversionFromTop).toBe(5);
    expect(funnelRes.destinations[0].provinceCode).toBe('79');
    expect(funnelRes.destinations[1].provinceCode).toBe('01');
  });

  it('GetHtxAnalyticsAlertsAndBatchesUseCase: trả đơn quá SLA 24h & lô cận hạn/quá hạn', async () => {
    const coopId = '11111111-1111-4111-8111-111111111111';
    const commerceQuery = vi
      .fn()
      // pendingSlaSubOrders
      .mockResolvedValueOnce([
        {
          subOrderId: 'so-1',
          orderId: 'o-1',
          orderCode: 'OCOP-2027-001',
          subTotal: 1500000,
          shippingFee: 35000,
          createdAt: '2027-01-01T02:00:00Z',
          confirmDeadlineAt: '2027-01-02T02:00:00Z',
          isOverdue: false,
        },
      ])
      // expiringBatches
      .mockResolvedValueOnce([
        {
          batchId: 'b-1',
          batchCode: 'BATCH-01',
          productId: 'p-1',
          productName: 'Cam Cao Phong',
          isPerishable: true,
          expiryDate: '2026-12-30',
          remainingQty: 12,
        },
      ])
      // openDisputes
      .mockResolvedValueOnce([])
      // recentLedgers
      .mockResolvedValueOnce([]);

    const res = await new GetHtxAnalyticsAlertsAndBatchesUseCase(
      new HtxCommerceAnalyticsRepository({
        query: commerceQuery,
      } as unknown as DataSource),
    ).execute(coopId);

    expect(res.pendingSlaSubOrders).toHaveLength(1);
    expect(res.expiringBatches[0].batchAlertStatus).toBe('EXPIRED');
    expect(res.expiringBatches[0].remainingQty).toBe(12);
  });
});
