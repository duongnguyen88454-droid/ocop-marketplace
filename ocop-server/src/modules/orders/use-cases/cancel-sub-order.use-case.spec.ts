import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { validateSync } from 'class-validator';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  RefundReasonType,
  RefundStatus,
  Role,
  ShippingMethod,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { Payment } from '../../payments/entities/payment.entity.js';
import { Refund } from '../../payments/entities/refund.entity.js';
import { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../../payments/entities/wallet-transaction.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { BuyerSubOrdersController } from '../buyer-sub-orders.controller.js';
import { CancelSubOrderDto } from '../dto/cancel-sub-order.dto.js';
import { Order } from '../entities/order.entity.js';
import { SubOrderItem } from '../entities/sub-order-item.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import type { OrdersQueryRepository } from '../repositories/orders-query.repository.js';
import { CancelSubOrderUseCase } from './cancel-sub-order.use-case.js';

function createLockQb<T>(rows: T[]) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    where: vi.fn(),
    andWhere: vi.fn(),
    orderBy: vi.fn(),
    setLock: vi.fn(),
    getMany: vi.fn().mockResolvedValueOnce(rows),
  };
  for (const fn of Object.values(qb)) {
    if (fn !== qb.getMany) fn.mockReturnValue(qb);
  }
  return qb;
}

describe('Buyer Cancel SubOrder (POST /api/v1/sub-orders/:subOrderId/cancel)', () => {
  it('BuyerSubOrdersController chỉ cho phép Role.BUYER và CancelSubOrderDto chấp nhận reason tùy chọn', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, BuyerSubOrdersController)).toEqual([
      Role.BUYER,
    ]);

    expect(validateSync(new CancelSubOrderDto())).toHaveLength(0);
    expect(
      validateSync(
        Object.assign(new CancelSubOrderDto(), { reason: 'Đổi kế hoạch' }),
      ),
    ).toHaveLength(0);
    expect(
      validateSync(
        Object.assign(new CancelSubOrderDto(), { reason: 'a'.repeat(1001) }),
      ),
    ).toHaveLength(1);
  });

  it('CancelSubOrderUseCase gọi repository và ánh xạ SubOrderResponse kèm reviewedProductIds', async () => {
    const reloaded = {
      id: 'sub-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.CANCELLED,
      shippingMethod: ShippingMethod.STANDARD_3PL,
      subTotal: 500_000,
      shippingFee: 30_000,
      trackingCode: null,
      rejectReason: 'Đổi số lượng',
      deliveredAt: null,
      confirmDeadlineAt: null,
      shipDeadlineAt: null,
      buyerConfirmedAt: null,
      createdAt: new Date('2027-01-02T03:00:00.000Z'),
      order: { orderCode: 'OCOP-20270102-0001' },
      cooperative: { cooperativeName: 'HTX A' },
      items: [],
    } as unknown as SubOrder;

    const cancelBuyerSubOrderWithLock = vi.fn().mockResolvedValueOnce(reloaded);
    const mockCmdRepo = {
      cancelBuyerSubOrderWithLock,
    } as unknown as OrdersCommandRepository;
    const mockQueryRepo = {
      findReviewedProductIdsBySubOrderIds: vi
        .fn()
        .mockResolvedValueOnce(new Map()),
    } as unknown as OrdersQueryRepository;

    const useCase = new CancelSubOrderUseCase(mockCmdRepo, mockQueryRepo);
    const res = await useCase.execute('buyer-1', 'sub-1', {
      reason: 'Đổi số lượng',
    });

    expect(cancelBuyerSubOrderWithLock).toHaveBeenCalledWith(
      'buyer-1',
      'sub-1',
      'Đổi số lượng',
    );
    expect(res.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(res.rejectReason).toBe('Đổi số lượng');
  });

  it('trả 404 khi không tìm thấy subOrder và 403 khi khác buyerId chủ đơn', async () => {
    const repoNotFound = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb({ findOne: vi.fn().mockResolvedValueOnce(null) }),
        ),
      } as unknown as DataSource,
      {} as OrdersQueryRepository,
    );

    await expect(
      repoNotFound.cancelBuyerSubOrderWithLock('buyer-1', 'sub-404'),
    ).rejects.toThrow(NotFoundException);

    const repoForbidden = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb({
            findOne: vi
              .fn()
              .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
              .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-other' }),
          }),
        ),
      } as unknown as DataSource,
      {} as OrdersQueryRepository,
    );

    await expect(
      repoForbidden.cancelBuyerSubOrderWithLock('buyer-1', 'sub-1'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('trả 409 khi đơn con đã được HTX xác nhận (không còn PENDING)', async () => {
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      orderStatus: SubOrderStatus.CONFIRMED,
    } as SubOrder;

    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb({
            findOne: vi
              .fn()
              .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
              .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-1' }),
            createQueryBuilder: vi
              .fn()
              .mockReturnValueOnce(createLockQb([subOrder])),
          }),
        ),
      } as unknown as DataSource,
      {} as OrdersQueryRepository,
    );

    await expect(
      repo.cancelBuyerSubOrderWithLock('buyer-1', 'sub-1'),
    ).rejects.toThrow(ConflictException);
  });

  it('đơn UNPAID 1 HTX: hoàn kho FEFO, hủy subOrder, expire Payment PENDING và đưa Order -> FAILED', async () => {
    const order = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PENDING,
      subTotal: 500_000,
      shippingFee: 30_000,
      totalAmount: 530_000,
    } as Order;
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 500_000,
      shippingFee: 30_000,
    } as SubOrder;
    const batch1 = { id: 'batch-1', remainingQty: 10 } as ProductBatch;
    const stalePayment = {
      id: 'pay-1',
      orderId: 'ord-1',
      status: PaymentAttemptStatus.PENDING,
    } as Payment;

    const qbCalls = [
      createLockQb([subOrder]),
      createLockQb([batch1]),
      createLockQb([stalePayment]),
    ];
    let qbIndex = 0;

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order),
      find: vi
        .fn()
        .mockResolvedValueOnce([
          { subOrderId: 'sub-1', batchId: 'batch-1', quantity: 5 },
        ] as SubOrderItem[]),
      createQueryBuilder: vi.fn(() => qbCalls[qbIndex++]),
      save: vi.fn(async (_entity: unknown, data: unknown) => data),
    };

    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(subOrder),
      } as unknown as OrdersQueryRepository,
    );

    await repo.cancelBuyerSubOrderWithLock('buyer-1', 'sub-1', '');

    expect(batch1.remainingQty).toBe(15);
    expect(subOrder.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(subOrder.rejectReason).toBe('Người mua yêu cầu hủy đơn');
    expect(stalePayment.status).toBe(PaymentAttemptStatus.EXPIRED);
    expect(order.paymentStatus).toBe(OrderPaymentStatus.FAILED);
  });

  it('đơn UNPAID nhiều HTX (hủy 1 phần): hoàn kho đơn bị hủy, tính lại tiền đơn tổng & reset UNPAID', async () => {
    const order = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PENDING,
      subTotal: 800_000,
      shippingFee: 70_000,
      totalAmount: 870_000,
    } as Order;
    const sub1 = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 300_000,
      shippingFee: 30_000,
    } as SubOrder;
    const sub2 = {
      id: 'sub-2',
      orderId: 'ord-1',
      coopId: 'coop-2',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 500_000,
      shippingFee: 40_000,
    } as SubOrder;
    const batch1 = { id: 'batch-1', remainingQty: 2 } as ProductBatch;
    const stalePayment = {
      id: 'pay-1',
      orderId: 'ord-1',
      status: PaymentAttemptStatus.PENDING,
    } as Payment;

    const qbCalls = [
      createLockQb([sub1, sub2]),
      createLockQb([batch1]),
      createLockQb([stalePayment]),
    ];
    let qbIndex = 0;

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order),
      find: vi
        .fn()
        .mockResolvedValueOnce([
          { subOrderId: 'sub-1', batchId: 'batch-1', quantity: 3 },
        ] as SubOrderItem[]),
      createQueryBuilder: vi.fn(() => qbCalls[qbIndex++]),
      save: vi.fn(async (_entity: unknown, data: unknown) => data),
    };

    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(sub1),
      } as unknown as OrdersQueryRepository,
    );

    await repo.cancelBuyerSubOrderWithLock('buyer-1', 'sub-1', 'Bỏ bớt HTX A');

    expect(batch1.remainingQty).toBe(5);
    expect(sub1.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(sub2.orderStatus).toBe(SubOrderStatus.PENDING);
    expect(stalePayment.status).toBe(PaymentAttemptStatus.EXPIRED);
    expect(order.paymentStatus).toBe(OrderPaymentStatus.UNPAID);
    expect(order.subTotal).toBe(500_000);
    expect(order.shippingFee).toBe(40_000);
    expect(order.totalAmount).toBe(540_000);
  });

  it('đơn đã PAID: hoàn kho FEFO, trừ escrowBalance, chuyển SplitLedger -> REFUND_PENDING & tạo Refund BUYER_CANCELLED_BEFORE_CONFIRM', async () => {
    const order = {
      id: 'ord-1',
      orderCode: 'OCOP-20270102-0001',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PAID,
      totalAmount: 1_000_000,
    } as Order;
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 500_000,
      shippingFee: 50_000,
    } as SubOrder;
    const batch1 = { id: 'batch-1', remainingQty: 5 } as ProductBatch;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      coopId: 'coop-1',
      grossAmount: 550_000,
      netCoopAmount: 475_000,
      escrowStatus: EscrowStatus.HELD,
      refundedAmount: 0,
    } as SplitLedger;
    const coop = { id: 'coop-1', escrowBalance: 475_000 } as Cooperative;

    const savedRefunds: Refund[] = [];
    const savedWalletTxs: WalletTransaction[] = [];
    const qbCalls = [createLockQb([subOrder]), createLockQb([batch1])];
    let qbIndex = 0;

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' }) // subOrderMeta
        .mockResolvedValueOnce(order) // Order lock
        .mockResolvedValueOnce(ledger) // SplitLedger lock
        .mockResolvedValueOnce(coop) // Cooperative lock
        .mockResolvedValueOnce({ id: 'payment-1', amount: 1_000_000 }), // reservePaidRefund
      find: vi
        .fn()
        .mockResolvedValueOnce([
          { subOrderId: 'sub-1', batchId: 'batch-1', quantity: 8 },
        ] as SubOrderItem[])
        .mockResolvedValueOnce([]), // existing refunds
      createQueryBuilder: vi.fn(() => qbCalls[qbIndex++]),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === Refund) savedRefunds.push(data as Refund);
        if (entity === WalletTransaction)
          savedWalletTxs.push(data as WalletTransaction);
        return data;
      }),
    };

    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(subOrder),
      } as unknown as OrdersQueryRepository,
    );

    await repo.cancelBuyerSubOrderWithLock(
      'buyer-1',
      'sub-1',
      'Khách đổi nhu cầu nhập hàng',
    );

    expect(batch1.remainingQty).toBe(13);
    expect(subOrder.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(subOrder.rejectReason).toBe('Khách đổi nhu cầu nhập hàng');
    expect(coop.escrowBalance).toBe(0);
    expect(ledger.escrowStatus).toBe(EscrowStatus.REFUND_PENDING);
    expect(savedWalletTxs[0]).toMatchObject({
      bucket: WalletBucket.ESCROW,
      entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
      amount: -475_000,
    });
    expect(savedRefunds[0]).toMatchObject({
      orderId: 'ord-1',
      subOrderId: 'sub-1',
      paymentId: 'payment-1',
      amount: 550_000,
      reasonType: RefundReasonType.BUYER_CANCELLED_BEFORE_CONFIRM,
      status: RefundStatus.PENDING,
    });
  });
});
