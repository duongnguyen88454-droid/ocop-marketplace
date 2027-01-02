import { BadRequestException, ConflictException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { Reflector } from '@nestjs/core';
import { validateSync } from 'class-validator';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentMethod,
  RefundReasonType,
  Role,
  ShippingMethod,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { OrdersCommandRepository } from '../../orders/repositories/orders-command.repository.js';
import type { OrdersQueryRepository } from '../../orders/repositories/orders-query.repository.js';
import { CreateOrderUseCase } from '../../orders/use-cases/create-order.use-case.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { PaymentWebhooksController } from '../controllers/payment-webhooks.controller.js';
import { PaymentsController } from '../controllers/payments.controller.js';
import { CreateOrderPaymentDto } from '../dto/create-order-payment.dto.js';
import { Payment } from '../entities/payment.entity.js';
import { Refund } from '../entities/refund.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';
import { HandleVnpayIpnUseCase } from './handle-vnpay-ipn.use-case.js';

function createChainQb(resultList: unknown[]) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    where: vi.fn(),
    orderBy: vi.fn(),
    setLock: vi.fn(),
    getMany: vi.fn().mockResolvedValueOnce(resultList),
  };
  for (const fn of Object.values(qb)) {
    if (fn !== qb.getMany) fn.mockReturnValue(qb);
  }
  return qb;
}

describe('Payment Week 2 Chặng 2 (Pay-First, Webhook/IPN, SplitLedger & #15/#19/#20)', () => {
  it('kiểm tra phân quyền Controllers: PaymentsController chỉ BUYER, WebhooksController công khai (không JwtAuthGuard)', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, PaymentsController)).toEqual([
      Role.BUYER,
    ]);
    expect(
      reflector.get<unknown[]>(GUARDS_METADATA, PaymentWebhooksController),
    ).toBeUndefined();
  });

  it('POST /api/v1/orders/:orderId/payments chỉ chấp nhận VNPAY', () => {
    expect(Object.values(PaymentMethod)).toEqual(['VNPAY']);
    const dto = new CreateOrderPaymentDto();
    expect(validateSync(dto)).toHaveLength(1);
    expect(
      validateSync(Object.assign(dto, { method: 'UNSUPPORTED' })),
    ).toHaveLength(1);
    expect(validateSync(Object.assign(dto, { method: 'VNPAY' }))).toHaveLength(
      0,
    );
  });

  it('CreateOrderUseCase (#15): chặn 400 INVALID_VAT_INFO khi requireVatInvoice=true mà thiếu thông tin VAT', async () => {
    const useCase = new CreateOrderUseCase({
      createOrderFromQuote: vi.fn(),
    } as unknown as OrdersCommandRepository);

    await expect(
      useCase.execute('buyer-1', '11111111-1111-4111-8111-111111111111', {
        quoteId: '22222222-2222-4222-8222-222222222222',
        receiverName: 'Anh A',
        receiverPhone: '0909123456',
        requireVatInvoice: true,
        vatCompanyName: 'Công ty A',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('createPaymentAttempt: chặn 409 PAYMENT_WINDOW_EXPIRED khi quá TTL 15 phút', async () => {
    const mockDataSource = {
      transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
        cb({
          findOne: vi.fn().mockResolvedValueOnce({
            id: 'ord-1',
            buyerId: 'buyer-1',
            paymentStatus: OrderPaymentStatus.UNPAID,
            paymentExpiresAt: new Date(Date.now() - 10_000),
          }),
        }),
      ),
    };
    const repo = new PaymentsCommandRepository(
      mockDataSource as unknown as DataSource,
      {} as PaymentGatewayRegistry,
    );

    await expect(
      repo.createPaymentAttempt('buyer-1', 'ord-1', PaymentMethod.VNPAY),
    ).rejects.toThrow(ConflictException);
  });

  it('handleVerifiedPaymentSuccess (PAID): tính hoa hồng 5% chỉ trên tiền hàng (bỏ ship), khóa coopId ASC, cộng escrowBalance & set confirmDeadlineAt 24h', async () => {
    const paymentEntity = {
      id: 'pay-1',
      orderId: 'ord-1',
      txnRef: 'TXN-1',
      amount: 1_100_000, // 1,000,000 tiền hàng + 100,000 ship
      status: PaymentAttemptStatus.PENDING,
    } as Payment;

    const orderEntity = {
      id: 'ord-1',
      orderCode: 'OCOP-20270101-AAA111',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PENDING,
      paymentExpiresAt: new Date(Date.now() + 10 * 60_000),
    } as Order;

    const subA = {
      id: 'sub-a',
      orderId: 'ord-1',
      coopId: 'coop-b',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 600_000,
      shippingFee: 40_000,
    } as SubOrder;
    const subB = {
      id: 'sub-b',
      orderId: 'ord-1',
      coopId: 'coop-a',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 400_000,
      shippingFee: 60_000,
    } as SubOrder;

    const coopA = { id: 'coop-a', escrowBalance: 0 } as Cooperative;
    const coopB = { id: 'coop-b', escrowBalance: 100_000 } as Cooperative;

    const subOrderQb = createChainQb([subA, subB]);
    const coopQb = createChainQb([coopA, coopB]);

    const savedLedgers: SplitLedger[] = [];
    const savedWalletTxs: WalletTransaction[] = [];
    const saveMock = vi.fn(async (entity: unknown, data: unknown) => {
      if (entity === SplitLedger) savedLedgers.push(...(data as SplitLedger[]));
      if (entity === WalletTransaction)
        savedWalletTxs.push(...(data as WalletTransaction[]));
      return data;
    });

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'pay-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(paymentEntity),
      createQueryBuilder: vi.fn((entity: unknown) => {
        if (entity === SubOrder) return subOrderQb;
        if (entity === Cooperative) return coopQb;
        throw new Error('Unexpected entity');
      }),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: saveMock,
    };

    const repo = new PaymentsCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {} as PaymentGatewayRegistry,
    );

    const res = await repo.handleVerifiedPaymentSuccess({
      txnRef: 'TXN-1',
      verifiedAmount: 1_100_000,
      gatewayTxnNo: 'GW-123',
      rawCallback: { status: 'PAID' },
    });

    expect(res).toEqual({
      kind: 'PAID',
      paymentId: 'pay-1',
      orderId: 'ord-1',
      status: PaymentAttemptStatus.PAID,
    });
    expect(orderEntity.paymentStatus).toBe(OrderPaymentStatus.PAID);
    expect(subA.confirmDeadlineAt).toBeInstanceOf(Date);
    expect(coopQb.where).toHaveBeenCalledWith('coop.id IN (:...coopIds)', {
      coopIds: ['coop-a', 'coop-b'],
    });

    // Hoa hồng 5% chỉ tính trên subTotal: 600,000 * 5% = 30,000 -> net = 570,000; 400,000 * 5% = 20,000 -> net = 380,000
    expect(savedLedgers).toHaveLength(2);
    expect(savedLedgers[0]).toMatchObject({
      subOrderId: 'sub-a',
      grossAmount: 640_000,
      subtotalAmount: 600_000,
      shippingPool: 40_000,
      platformFee: 30_000,
      netCoopAmount: 570_000,
      escrowStatus: EscrowStatus.HELD,
    });
    expect(coopB.escrowBalance).toBe(670_000); // 100k + 570k
    expect(coopA.escrowBalance).toBe(380_000); // 0 + 380k
    expect(savedWalletTxs[0]).toMatchObject({
      bucket: WalletBucket.ESCROW,
      entryType: WalletTransactionType.ESCROW_CREDIT,
    });
  });

  it('handleVerifiedPaymentSuccess (OVERPAYMENT): đơn đã PAID trước hoặc quá hạn TTL -> chuyển OVERPAYMENT và tạo Refund', async () => {
    const paymentEntity = {
      id: 'pay-dup',
      orderId: 'ord-1',
      txnRef: 'TXN-DUP',
      amount: 500_000,
      status: PaymentAttemptStatus.PENDING,
    } as Payment;
    const orderEntity = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PAID,
      paymentExpiresAt: new Date(Date.now() + 5 * 60_000),
    } as Order;
    const subOrderQb = createChainQb([]);
    const savedRefunds: Refund[] = [];
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'pay-dup', orderId: 'ord-1' })
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(paymentEntity),
      createQueryBuilder: vi.fn().mockReturnValue(subOrderQb),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === Refund) savedRefunds.push(data as Refund);
        return data;
      }),
    };

    const repo = new PaymentsCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource,
      {} as PaymentGatewayRegistry,
    );

    const res = await repo.handleVerifiedPaymentSuccess({
      txnRef: 'TXN-DUP',
      verifiedAmount: 500_000,
      gatewayTxnNo: 'GW-DUP',
      rawCallback: {},
    });

    expect(res).toEqual({
      kind: 'OVERPAYMENT',
      paymentId: 'pay-dup',
      orderId: 'ord-1',
      status: PaymentAttemptStatus.OVERPAYMENT,
    });
    expect(paymentEntity.status).toBe(PaymentAttemptStatus.OVERPAYMENT);
    expect(savedRefunds).toHaveLength(1);
    expect(savedRefunds[0]).toMatchObject({
      orderId: 'ord-1',
      paymentId: 'pay-dup',
      amount: 500_000,
      reasonType: RefundReasonType.OVERPAYMENT,
    });
  });

  it('HandleVnpayIpnUseCase: trả mã 97 khi chữ ký VNPay không hợp lệ', async () => {
    const vnpayUseCase = new HandleVnpayIpnUseCase(
      {
        getProvider: () => ({
          verifyWebhook: () => ({ isValidSignature: false }),
        }),
      } as unknown as PaymentGatewayRegistry,
      {} as PaymentsCommandRepository,
    );
    expect(await vnpayUseCase.execute({})).toEqual({
      RspCode: '97',
      Message: 'Invalid signature',
    });
  });

  it('#19 confirmSubOrderWithLock: chặn 409 PAYMENT_REQUIRED khi đơn tổng chưa PAID; set shipDeadlineAt 72h cho CONSOLIDATED_ROUTE khi đã PAID', async () => {
    const managerUnpaid = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({
          id: 'ord-1',
          paymentStatus: OrderPaymentStatus.UNPAID,
        })
        .mockResolvedValueOnce({
          id: 'sub-1',
          coopId: 'coop-1',
          orderStatus: SubOrderStatus.PENDING,
        }),
    };
    const repoUnpaid = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(managerUnpaid),
        ),
      } as unknown as DataSource,
      {} as OrdersQueryRepository,
    );

    await expect(
      repoUnpaid.confirmSubOrderWithLock('coop-1', 'sub-1'),
    ).rejects.toThrow(ConflictException);

    const subPaid = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.PENDING,
      shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
      confirmedAt: null as Date | null,
      shipDeadlineAt: null as Date | null,
    } as SubOrder;
    const managerPaid = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({
          id: 'ord-1',
          paymentStatus: OrderPaymentStatus.PAID,
        })
        .mockResolvedValueOnce(subPaid),
      save: vi.fn(async (_e: unknown, d: unknown) => d),
    };
    const repoPaid = new OrdersCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(managerPaid),
        ),
      } as unknown as DataSource,
      {
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(subPaid),
      } as unknown as OrdersQueryRepository,
    );

    const confirmed = await repoPaid.confirmSubOrderWithLock('coop-1', 'sub-1');
    expect(confirmed.orderStatus).toBe(SubOrderStatus.CONFIRMED);
    expect(subPaid.confirmedAt).toBeInstanceOf(Date);
    const diffHours =
      (subPaid.shipDeadlineAt!.getTime() - subPaid.confirmedAt!.getTime()) /
      3_600_000;
    expect(Math.round(diffHours)).toBe(72);
  });

  it('#20 rejectSubOrderWithLock sau khi đã PAID: hoàn kho + thu hồi escrowBalance + tạo phiếu chờ, giữ PAID', async () => {
    const orderEntity = {
      id: 'ord-1',
      totalAmount: 1000000,
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.PAID,
    } as Order;
    const subOrderEntity = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.PENDING,
      rejectReason: null as string | null,
    } as SubOrder;
    const batch1 = { id: 'batch-1', remainingQty: 5 } as ProductBatch;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      grossAmount: 550_000,
      netCoopAmount: 475_000,
      escrowStatus: EscrowStatus.HELD,
      refundedAmount: 0,
    } as SplitLedger;
    const coop = { id: 'coop-1', escrowBalance: 500_000 } as Cooperative;

    const batchQb = createChainQb([batch1]);
    const savedRefunds: Refund[] = [];
    const savedWalletTxs: WalletTransaction[] = [];

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' }) // meta
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(subOrderEntity)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(coop)
        .mockResolvedValueOnce({ id: 'payment-1', amount: 1000000 }),
      find: vi
        .fn()
        .mockResolvedValueOnce([
          { subOrderId: 'sub-1', batchId: 'batch-1', quantity: 10 },
        ] as SubOrderItem[])
        .mockResolvedValueOnce([]),
      createQueryBuilder: vi.fn().mockReturnValue(batchQb),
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
        findSubOrderDetailById: vi.fn().mockResolvedValueOnce(subOrderEntity),
      } as unknown as OrdersQueryRepository,
    );

    await repo.rejectSubOrderWithLock('coop-1', 'sub-1', 'Hết hàng đột xuất');

    expect(batch1.remainingQty).toBe(15);
    expect(subOrderEntity.orderStatus).toBe(SubOrderStatus.CANCELLED);
    expect(coop.escrowBalance).toBe(25_000); // 500k - 475k
    expect(ledger.escrowStatus).toBe(EscrowStatus.REFUND_PENDING);
    expect(ledger.refundedAmount).toBe(0);
    expect(orderEntity.paymentStatus).toBe(OrderPaymentStatus.PAID);
    expect(savedWalletTxs[0]).toMatchObject({
      bucket: WalletBucket.ESCROW,
      entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
      amount: -475_000,
    });
    expect(savedRefunds[0]).toMatchObject({
      amount: 550_000,
      reasonType: RefundReasonType.HTX_REJECTED_AFTER_PAID,
    });
  });

  it('handleVerifiedPaymentSuccess: bỏ qua đơn con đã CANCELLED khi ghi SplitLedger & rẽ OVERPAYMENT nếu Payment đã EXPIRED', async () => {
    const expiredPay = {
      id: 'pay-exp',
      orderId: 'ord-1',
      txnRef: 'TXN-EXP',
      amount: 1_000_000,
      status: PaymentAttemptStatus.EXPIRED,
    } as Payment;
    const orderEntity = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      paymentStatus: OrderPaymentStatus.UNPAID,
      totalAmount: 600_000,
      paymentExpiresAt: new Date(Date.now() + 5 * 60_000),
    } as Order;
    const subCancelled = {
      id: 'sub-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.CANCELLED,
      subTotal: 400_000,
      shippingFee: 0,
    } as SubOrder;
    const subActive = {
      id: 'sub-2',
      coopId: 'coop-2',
      orderStatus: SubOrderStatus.PENDING,
      subTotal: 550_000,
      shippingFee: 50_000,
    } as SubOrder;

    const savedRefunds: Refund[] = [];
    const managerExpired = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'pay-exp', orderId: 'ord-1' })
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(expiredPay),
      createQueryBuilder: vi
        .fn()
        .mockReturnValue(createChainQb([subCancelled, subActive])),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === Refund) savedRefunds.push(data as Refund);
        return data;
      }),
    };

    const repoExpired = new PaymentsCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(managerExpired),
        ),
      } as unknown as DataSource,
      {} as PaymentGatewayRegistry,
    );

    const expOutcome = await repoExpired.handleVerifiedPaymentSuccess({
      txnRef: 'TXN-EXP',
      verifiedAmount: 1_000_000,
      gatewayTxnNo: 'GW-EXP',
      rawCallback: {},
    });

    expect(expOutcome.kind).toBe('OVERPAYMENT');
    expect(savedRefunds[0]).toMatchObject({
      reasonType: RefundReasonType.OVERPAYMENT,
      amount: 1_000_000,
    });

    // Thanh toán phiên mới khớp đơn con còn lại (600k) -> chỉ ghi SplitLedger cho subActive
    const validPay = {
      id: 'pay-ok',
      orderId: 'ord-1',
      txnRef: 'TXN-OK',
      amount: 600_000,
      status: PaymentAttemptStatus.PENDING,
    } as Payment;
    const coop2 = { id: 'coop-2', escrowBalance: 0 } as Cooperative;
    const savedLedgers: SplitLedger[] = [];
    const qbList = [
      createChainQb([subCancelled, subActive]),
      createChainQb([coop2]),
    ];
    let qbIdx = 0;

    const managerOk = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'pay-ok', orderId: 'ord-1' })
        .mockResolvedValueOnce(orderEntity)
        .mockResolvedValueOnce(validPay),
      createQueryBuilder: vi.fn(() => qbList[qbIdx++]),
      create: vi.fn((_e: unknown, data: unknown) => data),
      save: vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === SplitLedger) savedLedgers.push(...(data as SplitLedger[]));
        return data;
      }),
    };

    const repoOk = new PaymentsCommandRepository(
      {
        transaction: vi.fn(async (cb: (m: unknown) => Promise<unknown>) =>
          cb(managerOk),
        ),
      } as unknown as DataSource,
      {} as PaymentGatewayRegistry,
    );

    const okOutcome = await repoOk.handleVerifiedPaymentSuccess({
      txnRef: 'TXN-OK',
      verifiedAmount: 600_000,
      gatewayTxnNo: 'GW-OK',
      rawCallback: {},
    });

    expect(okOutcome.kind).toBe('PAID');
    expect(savedLedgers).toHaveLength(1);
    expect(savedLedgers[0]).toMatchObject({ subOrderId: 'sub-2' });
    expect(subCancelled.confirmDeadlineAt).toBeUndefined();
    expect(subActive.confirmDeadlineAt).toBeInstanceOf(Date);
  });
});
