import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  OrderPaymentStatus,
  Role,
  ShippingMethod,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import { Dispute } from '../../disputes/entities/dispute.entity.js';
import { Review } from '../../reviews/entities/review.entity.js';
import type { User } from '../../users/entities/user.entity.js';
import { Order } from '../entities/order.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import { HtxSubOrdersController } from '../htx-sub-orders.controller.js';
import { OrdersController } from '../orders.controller.js';
import { OrdersQueryRepository } from '../repositories/orders-query.repository.js';
import { GetOrderDetailUseCase } from './get-order-detail.use-case.js';
import { ListBuyerOrdersUseCase } from './list-buyer-orders.use-case.js';
import { ListHtxSubOrdersUseCase } from './list-htx-sub-orders.use-case.js';

/**
 * File Unit Test cho Cụm 4 — Đọc đơn hàng (`#16`, `#17`, `#18`).
 *
 * Script này làm gì?
 * - Xác nhận phân quyền `@Roles(...)` trên `OrdersController` và `HtxSubOrdersController`.
 * - Kiểm tra Use Case `#16` (lịch sử đơn Buyer), `#17` (chi tiết đơn cho đúng Buyer hoặc Admin,
 *   chặn 403 Buyer khác, 404 khi không thấy) và `#18` (đơn con của HTX kèm `batchCode`).
 * - Kiểm tra `OrdersQueryRepository` lọc trạng thái đơn tổng/đơn con, tìm kiếm `keyword`
 *   theo `orderCode` hoặc `productName`, và phân trang 2 bước theo ID.
 */
function createMockOrderQb(overrides: Record<string, unknown> = {}) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    innerJoin: vi.fn(),
    innerJoinAndSelect: vi.fn(),
    leftJoinAndSelect: vi.fn(),
    select: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    orderBy: vi.fn(),
    addOrderBy: vi.fn(),
    offset: vi.fn(),
    limit: vi.fn(),
    clone: vi.fn(),
    getCount: vi.fn(),
    getRawMany: vi.fn(),
    getMany: vi.fn(),
    getOne: vi.fn(),
  };
  for (const fn of Object.values(qb)) {
    fn.mockReturnValue(qb);
  }
  qb.clone.mockImplementation(() => qb);
  Object.assign(qb, overrides);
  return qb;
}

describe('Orders Read Module (Cụm 4 Đọc: #16–#18)', () => {
  const sampleDate = new Date('2026-12-26T02:00:00.000Z');
  const sampleOrder = {
    id: 'order-1',
    orderCode: 'OCOP-20261226-0001',
    buyerId: 'buyer-1',
    paymentStatus: OrderPaymentStatus.UNPAID,
    subTotal: 1000000.4,
    shippingFee: 35000,
    totalAmount: 1035000.4,
    receiverName: 'Công ty Thực Phẩm Xanh',
    receiverPhone: '0909123456',
    shippingAddress: 'Quận 1, TP.HCM',
    note: 'Giao giờ hành chính',
    createdAt: sampleDate,
    subOrders: [
      {
        id: 'sub-1',
        coopId: 'coop-1',
        cooperative: { cooperativeName: 'HTX Trà Tân Cương' },
        orderStatus: SubOrderStatus.PENDING,
        shippingMethod: ShippingMethod.STANDARD_3PL,
        subTotal: 1000000.4,
        shippingFee: 35000,
        trackingCode: null,
        rejectReason: null,
        deliveredAt: null,
        createdAt: sampleDate,
        items: [
          {
            productId: 'prod-1',
            batchId: 'batch-1',
            batch: { batchCode: 'LOT-TC-01' },
            productName: 'Trà Shan Tuyết',
            quantity: 10,
            unitPrice: 100000.04,
            lineTotal: 1000000.4,
          },
        ],
      },
    ],
  };

  it('kiểm tra metadata phân quyền @Roles trên OrdersController và HtxSubOrdersController', () => {
    const reflector = new Reflector();
    const listBuyerHandler = Object.getOwnPropertyDescriptor(
      OrdersController.prototype,
      'listBuyerOrders',
    )?.value as (...args: never[]) => unknown;
    const getDetailHandler = Object.getOwnPropertyDescriptor(
      OrdersController.prototype,
      'getOrderDetail',
    )?.value as (...args: never[]) => unknown;

    expect(reflector.get<Role[]>(ROLES_KEY, listBuyerHandler)).toEqual([
      Role.BUYER,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, getDetailHandler)).toEqual([
      Role.BUYER,
      Role.ADMIN,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, HtxSubOrdersController)).toEqual([
      Role.HTX,
    ]);
  });

  describe('UseCases (#16–#18)', () => {
    const mockOrdersQueryRepo = {
      findBuyerOrders: vi.fn(),
      findOrderDetailById: vi.fn(),
      findHtxSubOrders: vi.fn(),
      findReviewedProductIdsBySubOrderIds: vi
        .fn()
        .mockResolvedValue(new Map<string, string[]>()),
      findDisputeStatusBySubOrderIds: vi
        .fn()
        .mockResolvedValue(new Map()),
    };
    const mockCoopsQueryRepo = {
      findByUserId: vi.fn(),
    };

    let listBuyerOrdersUseCase: ListBuyerOrdersUseCase;
    let getOrderDetailUseCase: GetOrderDetailUseCase;
    let listHtxSubOrdersUseCase: ListHtxSubOrdersUseCase;

    beforeEach(async () => {
      vi.clearAllMocks();
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          { provide: DeliverySimulationService, useValue: { schedule: vi.fn(), deliveryTimes: new Map() } },
          ListBuyerOrdersUseCase,
          GetOrderDetailUseCase,
          ListHtxSubOrdersUseCase,
          { provide: OrdersQueryRepository, useValue: mockOrdersQueryRepo },
          { provide: CooperativesQueryRepository, useValue: mockCoopsQueryRepo },
        ],
      }).compile();

      listBuyerOrdersUseCase = module.get(ListBuyerOrdersUseCase);
      getOrderDetailUseCase = module.get(GetOrderDetailUseCase);
      listHtxSubOrdersUseCase = module.get(ListHtxSubOrdersUseCase);
    });

    it('API #16: trả danh sách đơn hàng đã phân trang và làm tròn tiền VNĐ', async () => {
      mockOrdersQueryRepo.findBuyerOrders.mockResolvedValueOnce({
        items: [sampleOrder],
        total: 1,
      });

      const res = await listBuyerOrdersUseCase.execute('buyer-1', {});

      expect(mockOrdersQueryRepo.findBuyerOrders).toHaveBeenCalledWith({
        buyerId: 'buyer-1',
        status: undefined,
        page: 1,
        limit: 10,
      });
      expect(res.total).toBe(1);
      expect(res.page).toBe(1);
      expect(res.items[0]).toMatchObject({
        id: 'order-1',
        orderCode: 'OCOP-20261226-0001',
        subTotal: 1000000,
        shippingFee: 35000,
        totalAmount: 1035000,
      });
      expect(res.items[0].subOrders[0].items[0]).toMatchObject({
        batchCode: 'LOT-TC-01',
        unitPrice: 100000,
        lineTotal: 1000000,
      });
    });

    it('API #17: cho phép Buyer chủ đơn và Admin xem chi tiết; chặn 403 Buyer khác và 404 khi không thấy', async () => {
      mockOrdersQueryRepo.findOrderDetailById.mockResolvedValueOnce(null);
      await expect(
        getOrderDetailUseCase.execute(
          { id: 'buyer-1', role: Role.BUYER } as User,
          'missing-id',
        ),
      ).rejects.toThrow(NotFoundException);

      mockOrdersQueryRepo.findOrderDetailById.mockResolvedValueOnce(sampleOrder);
      await expect(
        getOrderDetailUseCase.execute(
          { id: 'other-buyer', role: Role.BUYER } as User,
          'order-1',
        ),
      ).rejects.toThrow(ForbiddenException);

      mockOrdersQueryRepo.findOrderDetailById.mockResolvedValueOnce(sampleOrder);
      const buyerRes = await getOrderDetailUseCase.execute(
        { id: 'buyer-1', role: Role.BUYER } as User,
        'order-1',
      );
      expect(buyerRes.id).toBe('order-1');

      mockOrdersQueryRepo.findOrderDetailById.mockResolvedValueOnce(sampleOrder);
      const adminRes = await getOrderDetailUseCase.execute(
        { id: 'admin-1', role: Role.ADMIN } as User,
        'order-1',
      );
      expect(adminRes.id).toBe('order-1');
    });

    it('API #18: trả danh sách đơn con của HTX kèm orderCode và batchCode FEFO', async () => {
      mockOrdersQueryRepo.findHtxSubOrders.mockResolvedValueOnce({
        items: [
          {
            ...sampleOrder.subOrders[0],
            order: { orderCode: 'OCOP-20261226-0001' },
          },
        ],
        total: 1,
      });

      const res = await listHtxSubOrdersUseCase.execute('coop-1', {
        status: SubOrderStatus.PENDING,
        keyword: 'Trà',
      });

      expect(mockOrdersQueryRepo.findHtxSubOrders).toHaveBeenCalledWith({
        coopId: 'coop-1',
        keyword: 'Trà',
        status: SubOrderStatus.PENDING,
        page: 1,
        limit: 10,
      });
      expect(res.items[0]).toMatchObject({
        id: 'sub-1',
        orderCode: 'OCOP-20261226-0001',
        cooperativeName: 'HTX Trà Tân Cương',
        orderStatus: SubOrderStatus.PENDING,
      });
      expect(res.items[0].items[0].batchCode).toBe('LOT-TC-01');
    });
  });

  describe('OrdersQueryRepository', () => {
    it('findBuyerOrders: lọc theo SubOrderStatus dùng EXISTS và phân trang 2 bước', async () => {
      const idQb = createMockOrderQb({
        getCount: vi.fn().mockResolvedValueOnce(1),
        getRawMany: vi.fn().mockResolvedValueOnce([{ id: 'order-1' }]),
      });
      const detailQb = createMockOrderQb({
        getMany: vi.fn().mockResolvedValueOnce([sampleOrder]),
      });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          OrdersQueryRepository,
          {
            provide: getRepositoryToken(Order),
            useValue: {
              createQueryBuilder: vi
                .fn()
                .mockReturnValueOnce(idQb)
                .mockReturnValueOnce(detailQb),
            },
          },
          { provide: getRepositoryToken(SubOrder), useValue: {} },
          { provide: getRepositoryToken(Review), useValue: {} },
          { provide: getRepositoryToken(Dispute), useValue: {} },
        ],
      }).compile();

      const repo = module.get(OrdersQueryRepository);
      const res = await repo.findBuyerOrders({
        buyerId: 'buyer-1',
        status: SubOrderStatus.CONFIRMED,
        page: 1,
        limit: 10,
      });

      expect(idQb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('FROM sub_orders so'),
        { status: SubOrderStatus.CONFIRMED },
      );
      expect(res.total).toBe(1);
      expect(res.items).toHaveLength(1);
    });

    it('findHtxSubOrders: lọc theo coopId, status và tìm keyword theo order_code / product_name', async () => {
      const idQb = createMockOrderQb({
        getCount: vi.fn().mockResolvedValueOnce(1),
        getRawMany: vi.fn().mockResolvedValueOnce([{ id: 'sub-1' }]),
      });
      const detailQb = createMockOrderQb({
        getMany: vi.fn().mockResolvedValueOnce([sampleOrder.subOrders[0]]),
      });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          OrdersQueryRepository,
          { provide: getRepositoryToken(Order), useValue: {} },
          {
            provide: getRepositoryToken(SubOrder),
            useValue: {
              createQueryBuilder: vi
                .fn()
                .mockReturnValueOnce(idQb)
                .mockReturnValueOnce(detailQb),
            },
          },
          { provide: getRepositoryToken(Review), useValue: {} },
          { provide: getRepositoryToken(Dispute), useValue: {} },
        ],
      }).compile();

      const repo = module.get(OrdersQueryRepository);
      const res = await repo.findHtxSubOrders({
        coopId: 'coop-1',
        status: SubOrderStatus.PENDING,
        keyword: '  OCOP-2026  ',
        page: 1,
        limit: 10,
      });
      expect(idQb.andWhere).toHaveBeenCalledWith(
        'ord.paymentStatus IN (:...paidStatuses)',
        { paidStatuses: [OrderPaymentStatus.PAID, OrderPaymentStatus.PARTIALLY_REFUNDED] },
      );
      expect(idQb.andWhere).toHaveBeenCalledWith(expect.stringContaining('split_ledgers'));

      expect(idQb.where).toHaveBeenCalledWith('subOrder.coopId = :coopId', {
        coopId: 'coop-1',
      });
      expect(idQb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('ord.order_code ILIKE :kw'),
        { kw: '%OCOP-2026%' },
      );
      expect(res.total).toBe(1);
      expect(res.items).toHaveLength(1);
    });
  });
});
