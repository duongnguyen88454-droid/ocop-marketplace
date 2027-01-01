import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  type Type,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource, Repository } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  EscrowStatus,
  PayoutBatchStatus,
  PaymentMethod,
  Role,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import type { PaymentConfig } from '../../../config/payment.config.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { AdminPayoutBatchesController } from '../controllers/admin-payout-batches.controller.js';
import { HtxPayoutBatchesController } from '../controllers/htx-payout-batches.controller.js';
import { PaymentDemoController } from '../controllers/payment-demo.controller.js';
import { Payment } from '../entities/payment.entity.js';
import { PayoutBatch } from '../entities/payout-batch.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import { PaymentDemoEnabledGuard } from '../guards/payment-demo-enabled.guard.js';
import type { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';
import { PayoutBatchesCommandRepository } from '../repositories/payout-batches-command.repository.js';
import { PayoutBatchesQueryRepository } from '../repositories/payout-batches-query.repository.js';
import { DemoSimulatePaidUseCase } from './demo-simulate-paid.use-case.js';

function makePaymentConfig(enableDemoTools: boolean): PaymentConfig {
  return {
    paymentTtlMinutes: 15,
    confirmSlaHours: 24,
    shipAlertHours: 48,
    escrowHoldHours: 48,
    enableDemoTools,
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
}

describe('Chặng 5: Weekly Batch Payout (SOA) & Công cụ Demo Env-Gated', () => {
  it('kiểm tra @Roles trên AdminPayoutBatchesController, HtxPayoutBatchesController và PaymentDemoController', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, AdminPayoutBatchesController)).toEqual([
      Role.ADMIN,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, HtxPayoutBatchesController)).toEqual([
      Role.HTX,
    ]);
    const simulatePaidMetaTarget = Object.getOwnPropertyDescriptor(
      PaymentDemoController.prototype,
      'simulatePaid',
    )?.value as Type<unknown>;
    const fastForwardMetaTarget = Object.getOwnPropertyDescriptor(
      PaymentDemoController.prototype,
      'fastForwardEscrow',
    )?.value as Type<unknown>;
    expect(reflector.get<Role[]>(ROLES_KEY, simulatePaidMetaTarget)).toEqual([
      Role.BUYER,
      Role.ADMIN,
    ]);
    expect(reflector.get<Role[]>(ROLES_KEY, fastForwardMetaTarget)).toEqual([
      Role.ADMIN,
    ]);
  });

  it('PaymentDemoEnabledGuard: chặn 403 khi ENABLE_PAYMENT_DEMO_TOOLS=false và cho phép khi true', () => {
    const disabledGuard = new PaymentDemoEnabledGuard(makePaymentConfig(false));
    expect(() => disabledGuard.canActivate()).toThrow(ForbiddenException);

    const enabledGuard = new PaymentDemoEnabledGuard(makePaymentConfig(true));
    expect(enabledGuard.canActivate()).toBe(true);
  });

  it('generateWeeklyPayoutBatchesWithLock: lập bảng kê SOA, trừ walletBalance về 0, bỏ qua HTX thiếu STK hoặc đang có lệnh PENDING_TRANSFER', async () => {
    const coopReady = {
      id: '11111111-1111-4111-8111-111111111111',
      cooperativeName: 'HTX Trà Sơn La',
      walletBalance: 2_500_000,
      bankName: 'Vietcombank',
      bankAccountNumber: '001100123456',
      bankAccountHolder: 'HTX TRA SON LA',
      bankBranch: 'Chi nhánh Sơn La',
    } as Cooperative;

    const coopNoBank = {
      id: '22222222-2222-4222-8222-222222222222',
      cooperativeName: 'HTX Chưa Có STK',
      walletBalance: 800_000,
      bankName: null,
      bankAccountNumber: null,
      bankAccountHolder: null,
      bankBranch: null,
    } as Cooperative;

    const coopHasPending = {
      id: '33333333-3333-4333-8333-333333333333',
      cooperativeName: 'HTX Đang Chờ CK',
      walletBalance: 1_200_000,
      bankName: 'BIDV',
      bankAccountNumber: '31410000111',
      bankAccountHolder: 'HTX DANG CHO',
      bankBranch: null,
    } as Cooperative;

    const coopQb = {
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      setLock: vi.fn().mockReturnThis(),
      getMany: vi
        .fn()
        .mockResolvedValue([coopReady, coopNoBank, coopHasPending]),
    };

    const batchQb = {
      select: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      getMany: vi
        .fn()
        .mockResolvedValue([{ id: 'open-batch-1', coopId: coopHasPending.id }]),
    };

    const ledgerAuditQb = {
      select: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getMany: vi.fn().mockResolvedValue([
        { id: 'led-audit-1', coopId: coopReady.id, subOrderId: 'sub-audit-1' },
      ]),
    };

    const savedWalletTxs: Array<Record<string, unknown>> = [];
    const now = new Date();
    const manager = {
      createQueryBuilder: vi.fn((entity) => {
        if (entity === Cooperative) return coopQb;
        if (entity === SplitLedger) return ledgerAuditQb;
        return batchQb;
      }),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === PayoutBatch) {
          return {
            ...(payload as Record<string, unknown>),
            id: 'batch-new-1',
            createdAt: now,
            updatedAt: now,
          };
        }
        if (entity === WalletTransaction) {
          savedWalletTxs.push(payload as Record<string, unknown>);
        }
        return payload;
      }),
    };

    const dataSource = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const repo = new PayoutBatchesCommandRepository(dataSource);
    const res = await repo.generateWeeklyPayoutBatchesWithLock('admin-1', {
      periodStart: '2026-12-25',
      periodEnd: '2026-12-31',
      note: 'Chốt kỳ tuần 52',
    });

    expect(res.createdCount).toBe(1);
    expect(res.totalPayoutAmount).toBe(2_500_000);
    expect(coopReady.walletBalance).toBe(0);
    expect(coopNoBank.walletBalance).toBe(800_000);
    expect(coopHasPending.walletBalance).toBe(1_200_000);
    expect(res.createdBatches[0].bankSnapshot.bankAccountNumber).toBe(
      '001100123456',
    );
    expect(res.createdBatches[0].bankSnapshot.includedLedgerIds).toEqual([
      'led-audit-1',
    ]);
    expect(res.createdBatches[0].bankSnapshot.includedSubOrderIds).toEqual([
      'sub-audit-1',
    ]);
    expect(savedWalletTxs).toEqual([
      expect.objectContaining({
        coopId: coopReady.id,
        payoutBatchId: 'batch-new-1',
        bucket: WalletBucket.AVAILABLE,
        entryType: WalletTransactionType.PAYOUT_HOLD,
        amount: -2_500_000,
        balanceAfter: 0,
      }),
    ]);
    expect(res.skipped).toEqual([
      expect.objectContaining({
        coopId: coopNoBank.id,
        reason: 'MISSING_BANK_ACCOUNT',
      }),
      expect.objectContaining({
        coopId: coopHasPending.id,
        reason: 'PENDING_BATCH_EXISTS',
      }),
    ]);

    await expect(
      repo.generateWeeklyPayoutBatchesWithLock('admin-1', {
        periodStart: '2027-01-10',
        periodEnd: '2027-01-01',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('markPayoutBatchPaidWithLock & cancelPayoutBatchWithLock: xác nhận đã CK (PAID) hoặc hủy hoàn tiền PAYOUT_REVERSAL', async () => {
    const now = new Date();
    const pendingBatchBase = {
      id: 'batch-1',
      coopId: 'coop-1',
      statementCode: 'SOA-20261231-111111-ABCDEF',
      periodStart: '2026-12-25',
      periodEnd: '2026-12-31',
      totalAmount: 2_500_000,
      bankSnapshot: {
        bankName: 'VCB',
        bankAccountNumber: '001100',
        bankAccountHolder: 'HTX A',
        bankBranch: null,
      },
      status: PayoutBatchStatus.PENDING_TRANSFER,
      bankRef: null as string | null,
      note: null as string | null,
      createdBy: 'admin-1',
      paidBy: null as string | null,
      paidAt: null as Date | null,
      createdAt: now,
      updatedAt: now,
    };
    const pendingBatch = pendingBatchBase as unknown as PayoutBatch;

    const managerPaid = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce(pendingBatch)
        .mockResolvedValueOnce({
          ...pendingBatchBase,
          status: PayoutBatchStatus.PAID,
          bankRef: 'UNC-VCB-888',
          paidBy: 'admin-1',
          paidAt: now,
          cooperative: { cooperativeName: 'HTX A' },
        }),
      save: vi.fn(async (_entity, payload) => payload),
    };
    const dsPaid = {
      transaction: vi.fn((cb: (m: typeof managerPaid) => Promise<unknown>) =>
        cb(managerPaid),
      ),
    } as unknown as DataSource;
    const cmdPaid = new PayoutBatchesCommandRepository(dsPaid);
    const paidRes = await cmdPaid.markPayoutBatchPaidWithLock(
      'admin-1',
      'batch-1',
      { bankRef: 'UNC-VCB-888' },
    );
    expect(paidRes.status).toBe(PayoutBatchStatus.PAID);
    expect(paidRes.bankRef).toBe('UNC-VCB-888');

    // Kiểm tra nhánh CANCEL -> hoàn tiền vào walletBalance kèm PAYOUT_REVERSAL
    const cancelBatchBase = {
      ...pendingBatchBase,
      id: 'batch-2',
      status: PayoutBatchStatus.PENDING_TRANSFER,
    };
    const cancelBatch = cancelBatchBase as unknown as PayoutBatch;
    const cooperative = {
      id: 'coop-1',
      cooperativeName: 'HTX A',
      walletBalance: 100_000,
    } as Cooperative;
    const reversalTxs: Array<Record<string, unknown>> = [];

    const managerCancel = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce(cancelBatch)
        .mockResolvedValueOnce(cooperative)
        .mockResolvedValueOnce({
          ...cancelBatchBase,
          status: PayoutBatchStatus.CANCELLED,
          cooperative,
        }),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === WalletTransaction) {
          reversalTxs.push(payload as Record<string, unknown>);
        }
        return payload;
      }),
    };
    const dsCancel = {
      transaction: vi.fn((cb: (m: typeof managerCancel) => Promise<unknown>) =>
        cb(managerCancel),
      ),
    } as unknown as DataSource;
    const cmdCancel = new PayoutBatchesCommandRepository(dsCancel);
    const cancelRes = await cmdCancel.cancelPayoutBatchWithLock(
      'admin-1',
      'batch-2',
      { note: 'Sai số tài khoản ngân hàng' },
    );

    expect(cancelRes.status).toBe(PayoutBatchStatus.CANCELLED);
    expect(cooperative.walletBalance).toBe(2_600_000);
    expect(reversalTxs).toEqual([
      expect.objectContaining({
        payoutBatchId: 'batch-2',
        bucket: WalletBucket.AVAILABLE,
        entryType: WalletTransactionType.PAYOUT_REVERSAL,
        amount: 2_500_000,
        balanceAfter: 2_600_000,
      }),
    ]);

    // Chặn 409 khi hủy lệnh đã PAID
    const managerAlreadyPaid = {
      findOne: vi.fn().mockResolvedValueOnce({
        id: 'batch-1',
        status: PayoutBatchStatus.PAID,
      }),
    };
    const dsAlreadyPaid = {
      transaction: vi.fn(
        (cb: (m: typeof managerAlreadyPaid) => Promise<unknown>) =>
          cb(managerAlreadyPaid),
      ),
    } as unknown as DataSource;
    const cmdAlreadyPaid = new PayoutBatchesCommandRepository(dsAlreadyPaid);
    await expect(
      cmdAlreadyPaid.cancelPayoutBatchWithLock('admin-1', 'batch-1', {
        note: 'Thử hủy đơn đã chuyển',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('PayoutBatchesQueryRepository.getPayoutBatchDetail: trả về SOA chi tiết & chặn 403 khi HTX xem chéo bảng kê khác', async () => {
    const now = new Date();
    const batch = {
      id: 'batch-1',
      coopId: 'coop-owner',
      cooperative: { cooperativeName: 'HTX Chủ Sở Hữu' },
      statementCode: 'SOA-20261231-001',
      periodStart: '2026-12-25',
      periodEnd: '2026-12-31',
      totalAmount: 950_000,
      bankSnapshot: {
        bankName: 'VCB',
        bankAccountNumber: '0011',
        bankAccountHolder: 'HTX',
        bankBranch: null,
      },
      status: PayoutBatchStatus.PENDING_TRANSFER,
      bankRef: null,
      note: null,
      createdBy: 'admin-1',
      paidBy: null,
      paidAt: null,
      createdAt: now,
      updatedAt: now,
    } as unknown as PayoutBatch;

    const ledQb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      getMany: vi.fn().mockResolvedValue([
        {
          subOrderId: 'sub-1',
          subOrder: { order: { orderCode: 'OCOP-01' } },
          grossAmount: 1_050_000,
          subtotalAmount: 1_000_000,
          shippingPool: 50_000,
          platformFee: 50_000,
          releasedAmount: 950_000,
          escrowStatus: EscrowStatus.RELEASED,
          releasedAt: now,
        },
      ]),
    };

    const queryRepo = new PayoutBatchesQueryRepository(
      { findOne: vi.fn().mockResolvedValue(batch) } as unknown as Repository<PayoutBatch>,
      { createQueryBuilder: vi.fn(() => ledQb) } as unknown as Repository<SplitLedger>,
      {
        find: vi.fn().mockResolvedValue([
          {
            id: 'tx-1',
            bucket: WalletBucket.AVAILABLE,
            entryType: WalletTransactionType.PAYOUT_HOLD,
            amount: -950_000,
            balanceAfter: 0,
            note: 'Hold',
            createdAt: now,
          },
        ]),
      } as unknown as Repository<WalletTransaction>,
    );

    const detail = await queryRepo.getPayoutBatchDetail(
      'batch-1',
      'coop-owner',
    );
    expect(detail.ledgerItems).toHaveLength(1);
    expect(detail.ledgerItems[0].orderCode).toBe('OCOP-01');
    expect(detail.payoutTransactions).toHaveLength(1);

    await expect(
      queryRepo.getPayoutBatchDetail('batch-1', 'coop-other'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('Demo tools: fastForwardEscrowForDemo giải ngân ngay khi autoRelease=true và DemoSimulatePaidUseCase chặn Buyer xem chéo', async () => {
    const order = { id: 'ord-1', orderCode: 'OCOP-99', buyerId: 'buyer-1' } as Order;
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      orderStatus: SubOrderStatus.DELIVERED,
    } as SubOrder;
    const ledger = {
      id: 'led-1',
      subOrderId: 'sub-1',
      coopId: 'coop-1',
      netCoopAmount: 950_000,
      escrowStatus: EscrowStatus.HELD,
      escrowReleaseAt: new Date(Date.now() + 48 * 3_600_000),
      releasedAmount: 0,
    } as SplitLedger;
    const cooperative = {
      id: 'coop-1',
      escrowBalance: 950_000,
      walletBalance: 0,
    } as Cooperative;

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce(order)
        .mockResolvedValueOnce(subOrder)
        .mockResolvedValueOnce(ledger)
        .mockResolvedValueOnce(cooperative),
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (_entity, payload) => payload),
    };
    const ds = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const cmdRepo = new PayoutBatchesCommandRepository(ds);
    const ffRes = await cmdRepo.fastForwardEscrowForDemo('sub-1', true);
    expect(ffRes.releasedImmediately).toBe(true);
    expect(ffRes.escrowStatus).toBe(EscrowStatus.RELEASED);
    expect(cooperative.walletBalance).toBe(950_000);
    expect(cooperative.escrowBalance).toBe(0);

    const demoSimulate = new DemoSimulatePaidUseCase(
      {
        findOne: vi.fn().mockResolvedValue({
          id: 'pay-1',
          orderId: 'ord-1',
          txnRef: 'TXN-01',
          method: PaymentMethod.VIETQR,
          amount: 1_000_000,
        }),
      } as unknown as Repository<Payment>,
      {
        findOne: vi.fn().mockResolvedValue({
          id: 'ord-1',
          buyerId: 'buyer-real',
        }),
      } as unknown as Repository<Order>,
      {} as PaymentsCommandRepository,
    );

    await expect(
      demoSimulate.execute({ id: 'buyer-intruder', role: Role.BUYER }, 'TXN-01'),
    ).rejects.toThrow(ForbiddenException);
  });
});
