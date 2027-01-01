import { ConflictException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentMethod,
  RefundReasonType,
  Role,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { BuyerSubOrdersController } from '../../orders/buyer-sub-orders.controller.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { OrdersCommandRepository } from '../../orders/repositories/orders-command.repository.js';
import type { OrdersQueryRepository } from '../../orders/repositories/orders-query.repository.js';
import { Product } from '../../products/entities/product.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { HtxWalletController } from '../controllers/htx-wallet.controller.js';
import { Payment } from '../entities/payment.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import { PaymentCronService } from '../jobs/payment-cron.service.js';
import type { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';

function createChainQb(resultList: unknown[]) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    innerJoin: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    orderBy: vi.fn(),
    take: vi.fn(),
    setLock: vi.fn(),
    getMany: vi.fn().mockResolvedValueOnce(resultList),
  };
  for (const fn of Object.values(qb)) {
    if (fn !== qb.getMany) fn.mockReturnValue(qb);
  }
  return qb;
}

describe('Chặng 3: Fulfillment (#21/#22/confirm-receipt), Ví HTX & 4 Cronjobs', () => {
  it('kiểm tra @Roles trên BuyerSubOrdersController (BUYER) và HtxWalletController (HTX)', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, BuyerSubOrdersController)).toEqual([
      Role.BUYER,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, HtxWalletController)).toEqual([
      Role.HTX,
    ]);
  });

  it('#21 shipSubOrderWithLock & #22 deliverSubOrderWithLock: chuyển trạng thái, cộng atomic soldCount và đặt escrowReleaseAt +48h', async () => {
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.CONFIRMED,
      trackingCode: null as string | null,
      shippedAt: null as Date | null,
      deliveredAt: null as Date | null,
    } as SubOrder;

    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      escrowStatus: EscrowStatus.HELD,
      escrowReleaseAt: null as Date | null,
    } as SplitLedger;

    const incrementMock = vi.fn().mockResolvedValue(undefined);
    const manager = {
      findOne: vi
        .fn()
        // Call 1 (#21 ship)
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1' })
        .mockResolvedValueOnce(subOrder)
        // Call 2 (#22 deliver)
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1' })
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(ledger),
      find: vi.fn().mockResolvedValueOnce([
        { productId: 'prod-b', quantity: 5 },
        { productId: 'prod-a', quantity: 10 },
      ] as SubOrderItem[]),
      increment: incrementMock,
      save: vi.fn(async (_e: unknown, d: unknown) => d),
    };

    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {
        findSubOrderDetailById: vi.fn().mockResolvedValue(subOrder),
      } as unknown as OrdersQueryRepository,
    );

    const shipped = await repo.shipSubOrderWithLock(
      'coop-1',
      'sub-1',
      'GHTK-999',
    );
    expect(shipped.orderStatus).toBe(SubOrderStatus.SHIPPING);
    expect(subOrder.trackingCode).toBe('GHTK-999');

    const delivered = await repo.deliverSubOrderWithLock('coop-1', 'sub-1');
    expect(delivered.orderStatus).toBe(SubOrderStatus.DELIVERED);
    expect(subOrder.deliveredAt).toBeInstanceOf(Date);
    expect(incrementMock).toHaveBeenNthCalledWith(
      1,
      Product,
      { id: 'prod-a' },
      'soldCount',
      10,
    );
    expect(incrementMock).toHaveBeenNthCalledWith(
      2,
      Product,
      { id: 'prod-b' },
      'soldCount',
      5,
    );
    expect(ledger.escrowReleaseAt).toBeInstanceOf(Date);
    const hoursDiff =
      (ledger.escrowReleaseAt!.getTime() - subOrder.deliveredAt!.getTime()) /
      3_600_000;
    expect(Math.round(hoursDiff)).toBe(48);
  });

  it('confirmSubOrderReceiptWithLock: Buyer xác nhận nhận hàng -> giải ngân ngay escrowBalance -> walletBalance và đóng cửa sổ khiếu nại', async () => {
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
      buyerConfirmedAt: null as Date | null,
    } as SubOrder;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      netCoopAmount: 950_000,
      escrowStatus: EscrowStatus.HELD,
      releasedAmount: 0,
      releasedAt: null as Date | null,
    } as SplitLedger;
    const coop = {
      id: 'coop-1',
      escrowBalance: 1_000_000,
      walletBalance: 200_000,
    } as Cooperative;

    const savedWalletTxs: WalletTransaction[] = [];
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({
          id: 'ord-1',
          orderCode: 'OCOP-20270101-111',
          buyerId: 'buyer-1',
        })
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(coop),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === WalletTransaction)
          savedWalletTxs.push(...(data as WalletTransaction[]));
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

    await repo.confirmSubOrderReceiptWithLock('buyer-1', 'sub-1');

    expect(subOrder.buyerConfirmedAt).toBeInstanceOf(Date);
    expect(coop.escrowBalance).toBe(50_000);
    expect(coop.walletBalance).toBe(1_150_000);
    expect(ledger.escrowStatus).toBe(EscrowStatus.RELEASED);
    expect(ledger.releasedAmount).toBe(950_000);
    expect(savedWalletTxs).toHaveLength(2);
    expect(savedWalletTxs[0]).toMatchObject({
      bucket: WalletBucket.ESCROW,
      entryType: WalletTransactionType.ESCROW_RELEASE,
      amount: -950_000,
    });
    expect(savedWalletTxs[1]).toMatchObject({
      bucket: WalletBucket.AVAILABLE,
      entryType: WalletTransactionType.ESCROW_RELEASE,
      amount: 950_000,
    });
  });

  it('confirmSubOrderReceiptWithLock: chặn 409 nếu ledger đang FROZEN bởi khiếu nại ODR', async () => {
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-1' })
        .mockResolvedValueOnce({
          id: 'sub-1',
          orderStatus: SubOrderStatus.DELIVERED,
          buyerConfirmedAt: null,
        })
        .mockResolvedValueOnce({
          id: 'led-1',
          escrowStatus: EscrowStatus.FROZEN,
        }),
    };
    const repo = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {} as OrdersQueryRepository,
    );

    await expect(
      repo.confirmSubOrderReceiptWithLock('buyer-1', 'sub-1'),
    ).rejects.toThrow(ConflictException);
  });

  it('Cronjob expireUnpaidOrders: query bù cổng thanh toán lần cuối trước khi hủy đơn, hoàn kho và đánh dấu payment EXPIRED', async () => {
    const overdueOrder = {
      id: 'ord-exp',
      paymentStatus: OrderPaymentStatus.UNPAID,
      paymentExpiresAt: new Date(Date.now() - 60_000),
    } as Order;
    const subOrder = {
      id: 'sub-exp',
      orderId: 'ord-exp',
      orderStatus: SubOrderStatus.PENDING,
      rejectReason: null as string | null,
    } as SubOrder;
    const stalePayment = {
      id: 'pay-exp',
      orderId: 'ord-exp',
      method: PaymentMethod.VIETQR,
      txnRef: 'TXN-EXP',
      amount: 500_000,
      status: PaymentAttemptStatus.PENDING,
    } as Payment;

    const qrMock = {
      connect: vi.fn(),
      startTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      isTransactionActive: true,
      query: vi.fn().mockResolvedValueOnce([{ locked: true }]),
      release: vi.fn(),
    };
    const orderQueryQb = createChainQb([overdueOrder]);
    const subOrderTxQb = createChainQb([subOrder]);
    const paymentTxQb = createChainQb([stalePayment]);

    const txManager = {
      findOne: vi.fn().mockResolvedValueOnce(overdueOrder),
      createQueryBuilder: vi.fn((entity: unknown) => {
        if (entity === SubOrder) return subOrderTxQb;
        if (entity === Payment) return paymentTxQb;
        throw new Error('Unexpected entity');
      }),
      save: vi.fn(async (_e: unknown, d: unknown) => d),
    };

    const mockDataSource = {
      createQueryRunner: vi.fn().mockReturnValue(qrMock),
      getRepository: vi.fn((entity: unknown) => {
        if (entity === Order) {
          return { createQueryBuilder: vi.fn().mockReturnValue(orderQueryQb) };
        }
        if (entity === Payment) {
          return { find: vi.fn().mockResolvedValueOnce([stalePayment]) };
        }
        throw new Error('Unexpected repo');
      }),
      transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
        cb(txManager),
      ),
    };

    const queryStatusMock = vi
      .fn()
      .mockResolvedValueOnce({ resolvedStatus: 'PAID', amount: 500_000 });
    const handleVerifiedMock = vi.fn().mockResolvedValueOnce({
      kind: 'OVERPAYMENT',
    });
    const restoreBatchesMock = vi.fn().mockResolvedValueOnce(undefined);

    const cron = new PaymentCronService(
      mockDataSource as unknown as DataSource,
      {
        getProvider: () => ({ queryStatus: queryStatusMock }),
      } as unknown as PaymentGatewayRegistry,
      {
        handleVerifiedPaymentSuccess: handleVerifiedMock,
      } as unknown as PaymentsCommandRepository,
      {
        restoreBatchesInsideTx: restoreBatchesMock,
      } as unknown as OrdersCommandRepository,
    );

    const count = await cron.expireUnpaidOrders();
    expect(count).toBe(1);
    expect(queryStatusMock).toHaveBeenCalledWith('TXN-EXP', stalePayment);
    expect(handleVerifiedMock).toHaveBeenCalledTimes(1);
    expect(restoreBatchesMock).toHaveBeenCalledWith(txManager, 'sub-exp');
    expect(overdueOrder.paymentStatus).toBe(OrderPaymentStatus.FAILED);
    expect(subOrder.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(stalePayment.status).toBe(PaymentAttemptStatus.EXPIRED);
    expect(qrMock.release).toHaveBeenCalled();
  });

  it('Cronjob expireOverdueConfirmSubOrders & releaseEscrowAfter48h: hủy quá hạn 24h với HTX_CONFIRM_TIMEOUT và giải ngân 48h', async () => {
    const overdueSub = {
      id: 'sub-24h',
      orderId: 'ord-24h',
      orderStatus: SubOrderStatus.PENDING,
      confirmDeadlineAt: new Date(Date.now() - 10_000),
    } as SubOrder;
    const dueLedger = {
      id: 'led-48h',
      subOrderId: 'sub-48h',
      coopId: 'coop-1',
      netCoopAmount: 400_000,
      escrowStatus: EscrowStatus.HELD,
      escrowReleaseAt: new Date(Date.now() - 10_000),
    } as SplitLedger;
    const coop = {
      id: 'coop-1',
      escrowBalance: 400_000,
      walletBalance: 100_000,
    } as Cooperative;

    const qrMock = {
      connect: vi.fn(),
      startTransaction: vi.fn(),
      rollbackTransaction: vi.fn(),
      isTransactionActive: true,
      query: vi.fn().mockResolvedValue([{ locked: true }]),
      release: vi.fn(),
    };
    const subQb = createChainQb([overdueSub]);
    const ledgerQb = createChainQb([dueLedger]);

    const cancelHelperMock = vi.fn().mockResolvedValueOnce(undefined);
    const txManagerConfirm = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'ord-24h', orderCode: 'OCOP-24H' })
        .mockResolvedValueOnce(overdueSub),
    };
    const txManagerRelease = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-48h', orderId: 'ord-48h' })
        .mockResolvedValueOnce({ id: 'ord-48h', orderCode: 'OCOP-48H' })
        .mockResolvedValueOnce({
          id: 'sub-48h',
          orderStatus: SubOrderStatus.DELIVERED,
        })
        .mockResolvedValueOnce(dueLedger)
        .mockResolvedValueOnce(coop),
      create: vi.fn((_e: unknown, d: unknown) => d),
      save: vi.fn(async (_e: unknown, d: unknown) => d),
    };

    const mockDataSource = {
      createQueryRunner: vi.fn().mockReturnValue(qrMock),
      getRepository: vi.fn((entity: unknown) => {
        if (entity === SubOrder) {
          return { createQueryBuilder: vi.fn().mockReturnValue(subQb) };
        }
        if (entity === SplitLedger) {
          return { createQueryBuilder: vi.fn().mockReturnValue(ledgerQb) };
        }
        throw new Error('Unexpected repo');
      }),
      transaction: vi
        .fn()
        .mockImplementationOnce(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(txManagerConfirm),
        )
        .mockImplementationOnce(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(txManagerRelease),
        ),
    };

    const cron = new PaymentCronService(
      mockDataSource as unknown as DataSource,
      {} as PaymentGatewayRegistry,
      {} as PaymentsCommandRepository,
      {
        cancelSubOrderAndRefundEscrowInsideTx: cancelHelperMock,
      } as unknown as OrdersCommandRepository,
    );

    expect(await cron.expireOverdueConfirmSubOrders()).toBe(1);
    expect(cancelHelperMock).toHaveBeenCalledWith(
      txManagerConfirm,
      expect.objectContaining({
        refundReasonType: RefundReasonType.HTX_CONFIRM_TIMEOUT,
      }),
    );

    expect(await cron.releaseEscrowAfter48h()).toBe(1);
    expect(coop.escrowBalance).toBe(0);
    expect(coop.walletBalance).toBe(500_000);
    expect(dueLedger.escrowStatus).toBe(EscrowStatus.RELEASED);
  });
});
