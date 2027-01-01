import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource, Repository } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  DisputeDecision,
  DisputeStatus,
  EscrowStatus,
  OrderPaymentStatus,
  RefundReasonType,
  RefundStatus,
  Role,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import type { PaymentConfig } from '../../../config/payment.config.js';
import type { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Refund } from '../../payments/entities/refund.entity.js';
import { SplitLedger } from '../../payments/entities/split-ledger.entity.js';
import { WalletTransaction } from '../../payments/entities/wallet-transaction.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { AdminDisputesController } from '../controllers/admin-disputes.controller.js';
import { DisputesController } from '../controllers/disputes.controller.js';
import { SubOrderDisputesController } from '../controllers/sub-order-disputes.controller.js';
import { Dispute } from '../entities/dispute.entity.js';
import { DisputesCommandRepository } from '../repositories/disputes-command.repository.js';
import { DisputesQueryRepository } from '../repositories/disputes-query.repository.js';

const testPaymentConfig: PaymentConfig = {
  paymentTtlMinutes: 15,
  confirmSlaHours: 24,
  shipAlertHours: 48,
  escrowHoldHours: 48,
  enableDemoTools: false,
  vietqr: {
    bankBin: '970415',
    accountNo: '113366668888',
    accountName: 'SAN TMDT OCOP B2B',
    webhookSecret: 'secret',
  },
  vnpay: {
    tmnCode: 'OCOPTEST',
    hashSecret: 'secret',
    paymentUrl: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
    returnUrl: 'http://localhost:5173/checkout/vnpay-return',
  },
};

describe('Chặng 4: Khiếu nại ODR (DisputesModule)', () => {
  it('kiểm tra @Roles trên SubOrderDisputesController, DisputesController và AdminDisputesController', () => {
    const reflector = new Reflector();
    expect(
      reflector.get<Role[]>(ROLES_KEY, SubOrderDisputesController),
    ).toEqual([Role.BUYER]);
    expect(reflector.get<Role[]>(ROLES_KEY, DisputesController)).toEqual([
      Role.BUYER,
      Role.HTX,
      Role.ADMIN,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, AdminDisputesController)).toEqual([
      Role.ADMIN,
    ]);
  });

  it('openDisputeWithLock: đóng băng SplitLedger -> FROZEN và tạo Dispute OPEN trong cửa sổ 48h', async () => {
    const now = new Date();
    const order = { id: 'ord-1', buyerId: 'buyer-1', orderCode: 'OCOP-01' } as Order;
    const subOrderBase = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
      deliveredAt: new Date(now.getTime() - 2 * 3_600_000),
      buyerConfirmedAt: null,
      subTotal: 1_000_000,
      shippingFee: 50_000,
    };
    const subOrder = subOrderBase as unknown as SubOrder;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      escrowStatus: EscrowStatus.HELD,
      escrowReleaseAt: new Date(now.getTime() + 46 * 3_600_000),
    } as SplitLedger;

    const savedDispute = {
      id: 'disp-1',
      subOrderId: 'sub-1',
      buyerId: 'buyer-1',
      reason: 'Hàng bị dập hỏng',
      evidenceUrl: 'https://cdn.example.com/ev1.jpg',
      batchCode: 'LOT-001',
      status: DisputeStatus.OPEN,
      decision: null,
      refundAmount: null,
      adminNote: null,
      resolvedBy: null,
      resolvedAt: null,
      createdAt: now,
      updatedAt: now,
      subOrder: { ...subOrderBase, order, cooperative: { cooperativeName: 'HTX A' } },
    };

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' }) // lookup SubOrder
        .mockResolvedValueOnce(order) // lock Order
        .mockResolvedValueOnce(subOrder) // lock SubOrder
        .mockResolvedValueOnce(null) // existing Dispute
        .mockResolvedValueOnce(ledger) // lock SplitLedger
        .mockResolvedValueOnce(savedDispute), // reload Dispute
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === Dispute) {
          return { ...payload, id: 'disp-1', createdAt: now, updatedAt: now };
        }
        return payload;
      }),
    };

    const dataSource = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const repo = new DisputesCommandRepository(dataSource, testPaymentConfig);
    const result = await repo.openDisputeWithLock('buyer-1', 'sub-1', {
      reason: 'Hàng bị dập hỏng',
      evidenceUrl: 'https://cdn.example.com/ev1.jpg',
      batchCode: 'LOT-001',
    });

    expect(ledger.escrowStatus).toBe(EscrowStatus.FROZEN);
    expect(result.status).toBe(DisputeStatus.OPEN);
    expect(result.batchCode).toBe('LOT-001');
    expect(result.subOrder?.cooperativeName).toBe('HTX A');
  });

  it('openDisputeWithLock: chặn 409 nếu Buyer đã bấm confirm-receipt hoặc đã quá hạn 48h', async () => {
    const now = new Date();
    const order = { id: 'ord-1', buyerId: 'buyer-1' } as Order;
    const confirmedSub = {
      id: 'sub-1',
      orderId: 'ord-1',
      orderStatus: SubOrderStatus.DELIVERED,
      buyerConfirmedAt: new Date(now.getTime() - 1000),
    } as SubOrder;

    const managerConfirmed = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(confirmedSub),
    };
    const ds1 = {
      transaction: vi.fn((cb: (m: typeof managerConfirmed) => Promise<unknown>) =>
        cb(managerConfirmed),
      ),
    } as unknown as DataSource;

    const repo1 = new DisputesCommandRepository(ds1, testPaymentConfig);
    await expect(
      repo1.openDisputeWithLock('buyer-1', 'sub-1', {
        reason: 'Lỗi',
        evidenceUrl: 'https://cdn.example.com/ev.jpg',
      }),
    ).rejects.toThrow(ConflictException);

    const expiredSub = {
      id: 'sub-2',
      orderId: 'ord-1',
      orderStatus: SubOrderStatus.DELIVERED,
      buyerConfirmedAt: null,
      deliveredAt: new Date(now.getTime() - 50 * 3_600_000),
    } as SubOrder;
    const expiredLedger = {
      id: 'led-2',
      subOrderId: 'sub-2',
      escrowStatus: EscrowStatus.HELD,
      escrowReleaseAt: new Date(now.getTime() - 2 * 3_600_000),
    } as SplitLedger;

    const managerExpired = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-2', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(expiredSub)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(expiredLedger),
    };
    const ds2 = {
      transaction: vi.fn((cb: (m: typeof managerExpired) => Promise<unknown>) =>
        cb(managerExpired),
      ),
    } as unknown as DataSource;

    const repo2 = new DisputesCommandRepository(ds2, testPaymentConfig);
    await expect(
      repo2.openDisputeWithLock('buyer-1', 'sub-2', {
        reason: 'Trễ 48h',
        evidenceUrl: 'https://cdn.example.com/ev.jpg',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('DisputesQueryRepository: lọc đúng theo role HTX và chặn 403 khi xem khiếu nại HTX khác', async () => {
    const qb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };

    const disputeRepo = {
      createQueryBuilder: vi.fn(() => qb),
      findOne: vi.fn().mockResolvedValue({
        id: 'disp-1',
        subOrderId: 'sub-1',
        buyerId: 'buyer-1',
        subOrder: { coopId: 'coop-other' },
      }),
    } as unknown as Repository<Dispute>;

    const coopQueryRepo = {
      findByUserId: vi.fn().mockResolvedValue({ id: 'coop-mine' }),
    } as unknown as CooperativesQueryRepository;

    const queryRepo = new DisputesQueryRepository(disputeRepo, coopQueryRepo);

    const listRes = await queryRepo.listDisputesByUser(
      { id: 'user-htx', role: Role.HTX },
      { page: 1, limit: 10 },
    );
    expect(listRes.total).toBe(0);
    expect(qb.andWhere).toHaveBeenCalledWith('subOrder.coopId = :coopId', {
      coopId: 'coop-mine',
    });

    await expect(
      queryRepo.getDisputeDetailByUser(
        { id: 'user-htx', role: Role.HTX },
        'disp-1',
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('resolveDisputeWithLock (RELEASE): giải ngân toàn bộ netCoopAmount từ escrowBalance -> walletBalance', async () => {
    const order = { id: 'ord-1', buyerId: 'buyer-1', orderCode: 'OCOP-10' } as Order;
    const subOrderBase = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
      subTotal: 1_000_000,
      shippingFee: 50_000,
    };
    const subOrder = subOrderBase as unknown as SubOrder;
    const disputeBase = {
      id: 'disp-1',
      subOrderId: 'sub-1',
      buyerId: 'buyer-1',
      reason: 'Nghi ngờ cân thiếu',
      evidenceUrl: 'https://cdn.example.com/1.jpg',
      status: DisputeStatus.OPEN,
    };
    const dispute = disputeBase as unknown as Dispute;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      coopId: 'coop-1',
      grossAmount: 1_050_000,
      netCoopAmount: 950_000,
      escrowStatus: EscrowStatus.FROZEN,
      releasedAmount: 0,
      refundedAmount: 0,
    } as SplitLedger;
    const cooperative = {
      id: 'coop-1',
      escrowBalance: 950_000,
      walletBalance: 100_000,
    } as Cooperative;

    const savedWalletTxs: Array<Record<string, unknown>> = [];
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'disp-1', subOrderId: 'sub-1' })
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(dispute)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(cooperative)
        .mockResolvedValueOnce({
          ...disputeBase,
          status: DisputeStatus.RESOLVED,
          decision: DisputeDecision.RELEASE,
          subOrder: { ...subOrderBase, order, cooperative },
        }),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === WalletTransaction) {
          if (Array.isArray(payload)) {
            savedWalletTxs.push(...(payload as Array<Record<string, unknown>>));
          } else {
            savedWalletTxs.push(payload as Record<string, unknown>);
          }
        }
        return payload;
      }),
    };

    const dataSource = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const repo = new DisputesCommandRepository(dataSource, testPaymentConfig);
    const result = await repo.resolveDisputeWithLock('admin-1', 'disp-1', {
      decision: DisputeDecision.RELEASE,
      note: 'HTX cân đúng quy chuẩn',
    });

    expect(cooperative.escrowBalance).toBe(0);
    expect(cooperative.walletBalance).toBe(1_050_000);
    expect(ledger.escrowStatus).toBe(EscrowStatus.RELEASED);
    expect(savedWalletTxs).toHaveLength(2);
    expect(result.decision).toBe(DisputeDecision.RELEASE);
    expect(result.refundAmount).toBeNull();
  });

  it('resolveDisputeWithLock (REFUND): trừ escrowBalance, tạo phiếu Refund DISPUTE_REFUND, đổi SubOrder -> RETURNED & Order -> REFUNDED', async () => {
    const order = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      orderCode: 'OCOP-20',
      paymentStatus: OrderPaymentStatus.PAID,
    } as Order;
    const subOrderBase = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
      subTotal: 1_000_000,
      shippingFee: 50_000,
    };
    const subOrder = subOrderBase as unknown as SubOrder;
    const disputeBase = {
      id: 'disp-1',
      subOrderId: 'sub-1',
      buyerId: 'buyer-1',
      status: DisputeStatus.OPEN,
    };
    const dispute = disputeBase as unknown as Dispute;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      coopId: 'coop-1',
      grossAmount: 1_050_000,
      netCoopAmount: 950_000,
      escrowStatus: EscrowStatus.FROZEN,
      refundedAmount: 0,
    } as SplitLedger;
    const cooperative = {
      id: 'coop-1',
      escrowBalance: 950_000,
      walletBalance: 0,
    } as Cooperative;

    const createdRefunds: Array<Record<string, unknown>> = [];
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'disp-1', subOrderId: 'sub-1' })
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(dispute)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(cooperative)
        .mockResolvedValueOnce({
          ...disputeBase,
          status: DisputeStatus.RESOLVED,
          decision: DisputeDecision.REFUND,
          refundAmount: 1_050_000,
          subOrder: {
            ...subOrderBase,
            orderStatus: SubOrderStatus.RETURNED,
            order,
            cooperative,
          },
        }),
      find: vi
        .fn()
        .mockResolvedValueOnce([{ productId: 'prod-1', quantity: 2 }])
        .mockResolvedValueOnce([
          { id: 'sub-1', orderStatus: SubOrderStatus.RETURNED },
        ]),
      createQueryBuilder: vi.fn(() => ({
        update: vi.fn().mockReturnThis(),
        set: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        execute: vi.fn().mockResolvedValue(undefined),
      })),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === Refund) {
          createdRefunds.push(payload as Record<string, unknown>);
        }
        return payload;
      }),
    };

    const dataSource = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const repo = new DisputesCommandRepository(dataSource, testPaymentConfig);
    const result = await repo.resolveDisputeWithLock('admin-1', 'disp-1', {
      decision: DisputeDecision.REFUND,
      note: 'Hàng mốc hỏng toàn bộ',
    });

    expect(cooperative.escrowBalance).toBe(0);
    expect(subOrder.orderStatus).toBe(SubOrderStatus.RETURNED);
    expect(order.paymentStatus).toBe(OrderPaymentStatus.REFUNDED);
    expect(ledger.escrowStatus).toBe(EscrowStatus.REFUNDED);
    expect(ledger.refundedAmount).toBe(1_050_000);
    expect(createdRefunds).toEqual([
      expect.objectContaining({
        amount: 1_050_000,
        reasonType: RefundReasonType.DISPUTE_REFUND,
        status: RefundStatus.PENDING,
      }),
    ]);
    expect(result.refundAmount).toBe(1_050_000);
  });

  it('resolveDisputeWithLock (PARTIAL_REFUND): hoàn refundAmount cho Buyer, giải ngân phần dư về walletBalance HTX và chặn refundAmount vượt netCoopAmount', async () => {
    const order = {
      id: 'ord-1',
      buyerId: 'buyer-1',
      orderCode: 'OCOP-30',
      paymentStatus: OrderPaymentStatus.PAID,
    } as Order;
    const subOrderBase = {
      id: 'sub-1',
      orderId: 'ord-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
      subTotal: 1_000_000,
      shippingFee: 50_000,
    };
    const subOrder = subOrderBase as unknown as SubOrder;
    const disputeBase = {
      id: 'disp-1',
      subOrderId: 'sub-1',
      buyerId: 'buyer-1',
      status: DisputeStatus.OPEN,
    };
    const dispute = disputeBase as unknown as Dispute;
    const ledgerBase = {
      id: 'led-1',
      subOrderId: 'sub-1',
      coopId: 'coop-1',
      grossAmount: 1_050_000,
      netCoopAmount: 950_000,
      escrowStatus: EscrowStatus.FROZEN,
      releasedAmount: 0,
      refundedAmount: 0,
    };
    const ledger = ledgerBase as unknown as SplitLedger;
    const cooperative = {
      id: 'coop-1',
      escrowBalance: 950_000,
      walletBalance: 100_000,
    } as Cooperative;

    const createdRefunds: Array<Record<string, unknown>> = [];
    const createdTxs: Array<Record<string, unknown>> = [];
    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'disp-1', subOrderId: 'sub-1' })
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(dispute)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(cooperative)
        .mockResolvedValueOnce({
          ...disputeBase,
          status: DisputeStatus.RESOLVED,
          decision: DisputeDecision.PARTIAL_REFUND,
          refundAmount: 300_000,
          subOrder: { ...subOrderBase, order, cooperative },
        }),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === Refund) {
          createdRefunds.push(payload as Record<string, unknown>);
        }
        if (entity === WalletTransaction) {
          createdTxs.push(payload as Record<string, unknown>);
        }
        return payload;
      }),
    };

    const dataSource = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const repo = new DisputesCommandRepository(dataSource, testPaymentConfig);
    const result = await repo.resolveDisputeWithLock('admin-1', 'disp-1', {
      decision: DisputeDecision.PARTIAL_REFUND,
      refundAmount: 300_000,
      note: 'Hư hỏng 30% lô hàng',
    });

    expect(cooperative.escrowBalance).toBe(0);
    expect(cooperative.walletBalance).toBe(750_000); // 100_000 + (950_000 - 300_000)
    expect(order.paymentStatus).toBe(OrderPaymentStatus.PARTIALLY_REFUNDED);
    expect(ledger.refundedAmount).toBe(300_000);
    expect(ledger.releasedAmount).toBe(650_000);
    expect(createdRefunds[0]).toEqual(
      expect.objectContaining({
        amount: 300_000,
        reasonType: RefundReasonType.DISPUTE_PARTIAL_REFUND,
      }),
    );
    expect(createdTxs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          bucket: WalletBucket.ESCROW,
          entryType: WalletTransactionType.ESCROW_REFUND_DEDUCT,
          amount: -950_000,
        }),
        expect.objectContaining({
          bucket: WalletBucket.AVAILABLE,
          entryType: WalletTransactionType.ESCROW_RELEASE,
          amount: 650_000,
        }),
      ]),
    );
    expect(result.refundAmount).toBe(300_000);

    // Kiểm tra trường hợp PARTIAL_REFUND vượt quá netCoopAmount -> 400 BadRequest
    const invalidManager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'disp-1', subOrderId: 'sub-1' })
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce({ ...disputeBase, status: DisputeStatus.OPEN })
        .mockResolvedValueOnce({ ...ledgerBase, escrowStatus: EscrowStatus.FROZEN })
        .mockResolvedValueOnce(cooperative),
    };
    const dsInvalid = {
      transaction: vi.fn((cb: (m: typeof invalidManager) => Promise<unknown>) =>
        cb(invalidManager),
      ),
    } as unknown as DataSource;
    const repoInvalid = new DisputesCommandRepository(
      dsInvalid,
      testPaymentConfig,
    );
    await expect(
      repoInvalid.resolveDisputeWithLock('admin-1', 'disp-1', {
        decision: DisputeDecision.PARTIAL_REFUND,
        refundAmount: 960_000,
        note: 'Vượt mức netCoopAmount',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
