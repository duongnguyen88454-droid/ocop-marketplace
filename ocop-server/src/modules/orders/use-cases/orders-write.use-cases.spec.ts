import { DeliverySimulationService } from '../jobs/delivery-simulation.service.js';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, type TestingModule } from '@nestjs/testing';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  OrderPaymentStatus,
  Role,
  ShippingMethod,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { SubOrderItem } from '../entities/sub-order-item.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import { HtxSubOrdersController } from '../htx-sub-orders.controller.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import type { OrdersQueryRepository } from '../repositories/orders-query.repository.js';
import { ConfirmHtxSubOrderUseCase } from './confirm-htx-sub-order.use-case.js';
import { RejectHtxSubOrderUseCase } from './reject-htx-sub-order.use-case.js';

/**
 * File Unit Test cho Cụm 4 — Ghi đơn con HTX (`#19` Confirm & `#20` Reject).
 *
 * Script này làm gì?
 * - Kiểm tra `HtxSubOrdersController` gắn `@Roles(Role.HTX)` + Use Case `#19`/`#20` truyền đúng `coopId` từ `ApprovedHtxGuard`.
 * - Kiểm tra `OrdersCommandRepository.confirmSubOrderWithLock`:
 *   + Khóa theo thứ tự `Order -> SubOrder` (`pessimistic_write`), trả 404 nếu không thấy, 403 nếu khác HTX,
 *     409 `PAYMENT_REQUIRED` nếu chưa `PAID`, 409 nếu không còn `PENDING`.
 *   + Chuyển `PENDING -> CONFIRMED` (gán `confirmedAt` & `shipDeadlineAt`) mà KHÔNG trừ kho thêm lần nữa.
 * - Kiểm tra `OrdersCommandRepository.rejectSubOrderWithLock`:
 *   + Chặn lý do chỉ toàn khoảng trắng (`400`), 404 / 403 / 409 theo đúng luật.
 *   + Sắp xếp `batchIds` tăng dần trước khi khóa `ProductBatch`, hoàn trả chính xác số lượng
 *     về từng lô đã trừ (bao gồm trường hợp 1 sản phẩm trừ qua nhiều lô FEFO).
 *   + Đổi trạng thái sang `CANCELLED` và lưu `rejectReason`.
 */
function createBatchLockQb(batches: ProductBatch[]) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    where: vi.fn(),
    orderBy: vi.fn(),
    setLock: vi.fn(),
    getMany: vi.fn().mockResolvedValueOnce(batches),
  };
  for (const fn of Object.values(qb)) {
    if (fn !== qb.getMany) {
      fn.mockReturnValue(qb);
    }
  }
  return qb;
}

describe('Orders Write Module (Cụm 4 Ghi: #19–#20)', () => {
  const sampleDate = new Date('2026-12-26T02:00:00.000Z');
  const buildReloadedSubOrder = (
    status: SubOrderStatus,
    rejectReason: string | null = null,
  ) =>
    ({
      id: 'sub-1',
      coopId: 'coop-1',
      orderStatus: status,
      shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
      subTotal: 2500000,
      shippingFee: 94000,
      trackingCode: null,
      rejectReason,
      deliveredAt: null,
      createdAt: sampleDate,
      order: { orderCode: 'OCOP-20261226-0001' },
      cooperative: { cooperativeName: 'HTX Đà Lạt' },
      items: [
        {
          productId: 'prod-1',
          batchId: 'batch-2',
          batch: { batchCode: 'LOT-02' },
          productName: 'Dâu tây sấy',
          quantity: 10,
          unitPrice: 50000,
          lineTotal: 500000,
        },
        {
          productId: 'prod-1',
          batchId: 'batch-1',
          batch: { batchCode: 'LOT-01' },
          productName: 'Dâu tây sấy',
          quantity: 40,
          unitPrice: 50000,
          lineTotal: 2000000,
        },
      ],
    }) as unknown as SubOrder;

  describe('UseCases (#19–#20)', () => {
    const mockOrdersCommandRepo = {
      confirmSubOrderWithLock: vi.fn(),
      rejectSubOrderWithLock: vi.fn(),
    };

    let confirmUseCase: ConfirmHtxSubOrderUseCase;
    let rejectUseCase: RejectHtxSubOrderUseCase;

    beforeEach(async () => {
      vi.clearAllMocks();
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          { provide: DeliverySimulationService, useValue: { schedule: vi.fn(), deliveryTimes: new Map() } },
          ConfirmHtxSubOrderUseCase,
          RejectHtxSubOrderUseCase,
          { provide: OrdersCommandRepository, useValue: mockOrdersCommandRepo },
        ],
      }).compile();

      confirmUseCase = module.get(ConfirmHtxSubOrderUseCase);
      rejectUseCase = module.get(RejectHtxSubOrderUseCase);
    });

    it('kiểm tra HtxSubOrdersController gắn @Roles(Role.HTX)', () => {
      const reflector = new Reflector();
      expect(reflector.get<Role[]>(ROLES_KEY, HtxSubOrdersController)).toEqual([
        Role.HTX,
      ]);
    });

    it('API #19 & #20: gọi repository đúng coopId và map sang SubOrderResponse', async () => {
      mockOrdersCommandRepo.confirmSubOrderWithLock.mockResolvedValueOnce(
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );
      const confirmed = await confirmUseCase.execute('coop-1', 'sub-1');
      expect(confirmed.orderStatus).toBe(SubOrderStatus.CONFIRMED);
      expect(confirmed.items).toHaveLength(2);

      mockOrdersCommandRepo.rejectSubOrderWithLock.mockResolvedValueOnce(
        buildReloadedSubOrder(SubOrderStatus.CANCELLED, 'Kho bị ngập'),
      );
      const rejected = await rejectUseCase.execute('coop-1', 'sub-1', {
        reason: 'Kho bị ngập',
      });
      expect(rejected.orderStatus).toBe(SubOrderStatus.CANCELLED);
      expect(rejected.rejectReason).toBe('Kho bị ngập');
    });
  });

  describe('OrdersCommandRepository (#19–#20)', () => {
    function buildRepo(manager: Record<string, unknown>, reloaded: SubOrder) {
      const mockQueryRepo = {
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(reloaded),
      };
      const mockDataSource = {
        transaction: vi.fn(
          async (cb: (m: Record<string, unknown>) => Promise<unknown>) =>
            cb(manager),
        ),
      };
      return {
        repo: new OrdersCommandRepository(
          mockDataSource as unknown as DataSource,
          mockQueryRepo as unknown as OrdersQueryRepository,
        ),
        mockQueryRepo,
      };
    }

    it('API #19: ném 404 / 403 / 409 khi đơn không tồn tại, khác HTX, chưa PAID hoặc đã xử lý', async () => {
      const { repo: repoMissing } = buildRepo(
        { findOne: vi.fn().mockResolvedValueOnce(null) },
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );
      await expect(
        repoMissing.confirmSubOrderWithLock('coop-1', 'missing'),
      ).rejects.toThrow(NotFoundException);

      const { repo: repoWrongCoop } = buildRepo(
        {
          findOne: vi
            .fn()
            .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
            .mockResolvedValueOnce({
              id: 'ord-1',
              paymentStatus: OrderPaymentStatus.PAID,
            })
            .mockResolvedValueOnce({
              id: 'sub-1',
              orderId: 'ord-1',
              coopId: 'other-coop',
              orderStatus: SubOrderStatus.PENDING,
            }),
        },
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );
      await expect(
        repoWrongCoop.confirmSubOrderWithLock('coop-1', 'sub-1'),
      ).rejects.toThrow(ForbiddenException);

      const { repo: repoUnpaid } = buildRepo(
        {
          findOne: vi
            .fn()
            .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
            .mockResolvedValueOnce({
              id: 'ord-1',
              paymentStatus: OrderPaymentStatus.UNPAID,
            })
            .mockResolvedValueOnce({
              id: 'sub-1',
              orderId: 'ord-1',
              coopId: 'coop-1',
              orderStatus: SubOrderStatus.PENDING,
            }),
        },
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );
      await expect(
        repoUnpaid.confirmSubOrderWithLock('coop-1', 'sub-1'),
      ).rejects.toThrow(ConflictException);

      const { repo: repoConflict } = buildRepo(
        {
          findOne: vi
            .fn()
            .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
            .mockResolvedValueOnce({
              id: 'ord-1',
              paymentStatus: OrderPaymentStatus.PAID,
            })
            .mockResolvedValueOnce({
              id: 'sub-1',
              orderId: 'ord-1',
              coopId: 'coop-1',
              orderStatus: SubOrderStatus.CONFIRMED,
            }),
        },
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );
      await expect(
        repoConflict.confirmSubOrderWithLock('coop-1', 'sub-1'),
      ).rejects.toThrow(ConflictException);
    });

    it('API #19: chuyển PENDING -> CONFIRMED với khóa pessimistic_write và không trừ kho thêm', async () => {
      const orderEntity = {
        id: 'ord-1',
        paymentStatus: OrderPaymentStatus.PAID,
      };
      const subOrderEntity = {
        id: 'sub-1',
        orderId: 'ord-1',
        coopId: 'coop-1',
        shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
        orderStatus: SubOrderStatus.PENDING,
        confirmedAt: null as Date | null,
        shipDeadlineAt: null as Date | null,
      };
      const saveMock = vi.fn().mockResolvedValueOnce(subOrderEntity);
      const findOneMock = vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(subOrderEntity);

      const { repo } = buildRepo(
        { findOne: findOneMock, save: saveMock },
        buildReloadedSubOrder(SubOrderStatus.CONFIRMED),
      );

      const res = await repo.confirmSubOrderWithLock('coop-1', 'sub-1');

      expect(findOneMock).toHaveBeenCalledWith(SubOrder, {
        where: { id: 'sub-1' },
        lock: { mode: 'pessimistic_write' },
      });
      expect(subOrderEntity.orderStatus).toBe(SubOrderStatus.CONFIRMED);
      expect(subOrderEntity.confirmedAt).toBeInstanceOf(Date);
      expect(subOrderEntity.shipDeadlineAt).toBeInstanceOf(Date);
      expect(saveMock).toHaveBeenCalledWith(SubOrder, subOrderEntity);
      expect(res.orderStatus).toBe(SubOrderStatus.CONFIRMED);
    });

    it('API #20: ném 400 nếu reason chỉ toàn khoảng trắng', async () => {
      const { repo } = buildRepo(
        {},
        buildReloadedSubOrder(SubOrderStatus.CANCELLED, 'x'),
      );
      await expect(
        repo.rejectSubOrderWithLock('coop-1', 'sub-1', '    '),
      ).rejects.toThrow(BadRequestException);
    });

    it.each([
      OrderPaymentStatus.UNPAID,
      OrderPaymentStatus.PENDING,
      OrderPaymentStatus.FAILED,
      OrderPaymentStatus.REFUNDED,
    ])('chặn HTX từ chối đơn %s trước khi hoàn kho', async (paymentStatus) => {
      const save = vi.fn();
      const { repo } = buildRepo({
        findOne: vi.fn()
          .mockResolvedValueOnce({ orderId: 'ord-1' })
          .mockResolvedValueOnce({ paymentStatus })
          .mockResolvedValueOnce({ coopId: 'coop-1', orderStatus: SubOrderStatus.PENDING }),
        save,
      }, buildReloadedSubOrder(SubOrderStatus.PENDING));
      await expect(repo.rejectSubOrderWithLock('coop-1', 'sub-1', 'Hết hàng'))
        .rejects.toMatchObject({ status: 409, response: { code: 'PAYMENT_REQUIRED' } });
      expect(save).not.toHaveBeenCalled();
    });

    it.each([OrderPaymentStatus.PAID, OrderPaymentStatus.PARTIALLY_REFUNDED])('API #20 %s: hoàn trả đúng số lượng về từng lô FEFO (sắp batchId chống deadlock) và chuyển CANCELLED', async (paymentStatus) => {
      const orderEntity = {
        id: 'ord-1',
        totalAmount: 100,
        paymentStatus,
      };
      const subOrderEntity = {
        id: 'sub-1',
        orderId: 'ord-1',
        coopId: 'coop-1',
        orderStatus: SubOrderStatus.PENDING,
        rejectReason: null as string | null,
      };

      const batchA = { id: 'batch-a', remainingQty: 5 } as ProductBatch;
      const batchB = { id: 'batch-b', remainingQty: 0 } as ProductBatch;
      const batchQb = createBatchLockQb([batchA, batchB]);

      const saveMock = vi.fn(async (_entity: unknown, data: unknown) => data);
      const findMock = vi.fn().mockResolvedValueOnce([
        { subOrderId: 'sub-1', batchId: 'batch-b', quantity: 20 },
        { subOrderId: 'sub-1', batchId: 'batch-a', quantity: 10 },
      ] as SubOrderItem[]);

      const { repo } = buildRepo(
        {
          findOne: vi
            .fn()
            .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
            .mockResolvedValueOnce(orderEntity)
            .mockResolvedValueOnce(subOrderEntity)
            .mockResolvedValueOnce({ escrowStatus: 'HELD', grossAmount: 50, netCoopAmount: 45 })
            .mockResolvedValueOnce({ id: 'coop-1', escrowBalance: 45 })
            .mockResolvedValueOnce({ id: 'payment-1', amount: 100 }),
          create: (_entity: unknown, data: unknown) => data,
          find: findMock.mockResolvedValueOnce([]),
          createQueryBuilder: vi.fn().mockReturnValue(batchQb),
          save: saveMock,
        },
        buildReloadedSubOrder(SubOrderStatus.CANCELLED, 'Hàng hư hỏng'),
      );

      const res = await repo.rejectSubOrderWithLock(
        'coop-1',
        'sub-1',
        '  Hàng hư hỏng  ',
      );

      expect(batchQb.where).toHaveBeenCalledWith('pb.id IN (:...batchIds)', {
        batchIds: ['batch-a', 'batch-b'],
      });
      expect(saveMock).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
        reasonType: 'HTX_REJECTED_AFTER_PAID', amount: 50, status: 'PENDING',
      }));
      expect(batchA.remainingQty).toBe(15);
      expect(batchB.remainingQty).toBe(20);
      expect(subOrderEntity.orderStatus).toBe(SubOrderStatus.CANCELLED);
      expect(subOrderEntity.rejectReason).toBe('Hàng hư hỏng');
      expect(saveMock).toHaveBeenCalledWith(ProductBatch, [batchA, batchB]);
      expect(saveMock).toHaveBeenCalledWith(SubOrder, subOrderEntity);
      expect(res.orderStatus).toBe(SubOrderStatus.CANCELLED);
    });
  });
});
