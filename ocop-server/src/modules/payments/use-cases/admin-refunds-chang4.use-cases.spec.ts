import { ConflictException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource, Repository } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  RefundReasonType,
  RefundStatus,
  Role,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import type { Order } from '../../orders/entities/order.entity.js';
import type { Cooperative } from '../../users/entities/cooperative.entity.js';
import { AdminRefundsController } from '../controllers/admin-refunds.controller.js';
import type { Payment } from '../entities/payment.entity.js';
import { Refund } from '../entities/refund.entity.js';
import type { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import { PaymentsCommandRepository } from '../repositories/payments-command.repository.js';
import { PaymentsQueryRepository } from '../repositories/payments-query.repository.js';
import { ListAdminRefundsUseCase } from './list-admin-refunds.use-case.js';

describe('Chặng 4: Admin Refunds Queue (`AdminRefundsController` & Repositories)', () => {
  it('kiểm tra @Roles(Role.ADMIN) trên AdminRefundsController', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, AdminRefundsController)).toEqual([
      Role.ADMIN,
    ]);
  });

  it('listAdminRefunds: lọc status, reasonType, orderId và trả về { items, page, total }', async () => {
    const now = new Date();
    const qb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([
        [
          {
            id: 'ref-1',
            orderId: 'ord-1',
            order: { orderCode: 'OCOP-01' },
            subOrderId: 'sub-1',
            paymentId: 'payment-1',
            buyerId: 'buyer-1',
            amount: 500_000,
            reasonType: RefundReasonType.DISPUTE_REFUND,
            status: RefundStatus.PENDING,
            refundRef: null,
            adminNote: 'Chờ chuyển khoản',
            processedBy: null,
            processedAt: null,
            createdAt: now,
            updatedAt: now,
          },
        ],
        1,
      ]),
    };

    const queryRepo = new PaymentsQueryRepository(
      {} as Repository<Order>,
      {} as Repository<Payment>,
      {} as Repository<Cooperative>,
      {} as Repository<WalletTransaction>,
      { createQueryBuilder: vi.fn(() => qb) } as unknown as Repository<Refund>,
    );

    const useCase = new ListAdminRefundsUseCase(queryRepo);
    const result = await useCase.execute({
      status: RefundStatus.PENDING,
      reasonType: RefundReasonType.DISPUTE_REFUND,
      orderId: 'ord-1',
      page: 1,
      limit: 10,
    });

    expect(result.total).toBe(1);
    expect(result.page).toBe(1);
    expect(result.items[0].orderCode).toBe('OCOP-01');
    expect(result.items[0].amount).toBe(500_000);
    expect(qb.andWhere).toHaveBeenCalledTimes(3);
  });

  it('completeRefundWithLock: chuyển PENDING -> COMPLETED kèm refundRef, chặn 409 nếu đã COMPLETED và 404 nếu không tồn tại', async () => {
    const pendingRefundBase = {
      id: 'ref-1',
      orderId: 'ord-1',
      order: { orderCode: 'OCOP-01' },
      subOrderId: 'sub-1',
      paymentId: 'payment-1',
      buyerId: 'buyer-1',
      amount: 500_000,
      reasonType: RefundReasonType.DISPUTE_REFUND,
      status: RefundStatus.PENDING,
      refundRef: null as string | null,
      adminNote: 'Old note',
      processedBy: null as string | null,
      processedAt: null as Date | null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const pendingRefund = pendingRefundBase as unknown as Refund;

    const deliveredSubOrder = {
      id: 'sub-1',
      coopId: 'coop-1',
      orderStatus: SubOrderStatus.DELIVERED,
    };
    const managerOk = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce(pendingRefund)
        .mockResolvedValueOnce({id:'ord-1',buyerId:'buyer-1',totalAmount:500000,orderCode:'OCOP-01'})
        .mockResolvedValueOnce(pendingRefund)
        .mockResolvedValueOnce({ id: 'payment-1', amount: 500000 })
        .mockResolvedValueOnce(deliveredSubOrder)
        .mockResolvedValueOnce({
          escrowStatus: 'REFUND_PENDING',
          refundedAmount: 0,
          grossAmount: 500000,
        }),
      findOneOrFail: vi
        .fn()
        .mockResolvedValue({
          id: 'ord-1',
          buyerId: 'buyer-1',
          totalAmount: 500000,
          orderCode: 'OCOP-01',
        }),
      find: vi.fn().mockResolvedValue([pendingRefund]),
      save: vi.fn(async (_entity, payload) => payload),
    };

    const dsOk = {
      transaction: vi.fn((cb: (m: typeof managerOk) => Promise<unknown>) =>
        cb(managerOk),
      ),
    } as unknown as DataSource;

    const cmdRepoOk = new PaymentsCommandRepository(
      dsOk,
      {} as PaymentGatewayRegistry,
    );

    const completed = await cmdRepoOk.completeRefundWithLock(
      'admin-1',
      'ref-1',
      {
        refundRef: '  VCB-REF-999  ',
        adminNote: 'Đã hoàn tiền xong',
      },
    );

    expect(completed.status).toBe(RefundStatus.COMPLETED);
    expect(completed.refundRef).toBe('VCB-REF-999');
    expect(completed.processedBy).toBe('admin-1');
    expect(deliveredSubOrder.orderStatus).toBe(SubOrderStatus.RETURNED);

    // Chặn 409 khi hoàn tất lại phiếu đã COMPLETED
    const managerAlreadyDone = {
      findOne: vi.fn().mockResolvedValue({
        id: 'ref-1',
        status: RefundStatus.COMPLETED,
      }),
    };
    const dsAlreadyDone = {
      transaction: vi.fn(
        (cb: (m: typeof managerAlreadyDone) => Promise<unknown>) =>
          cb(managerAlreadyDone),
      ),
    } as unknown as DataSource;
    const cmdRepoDone = new PaymentsCommandRepository(
      dsAlreadyDone,
      {} as PaymentGatewayRegistry,
    );

    await expect(
      cmdRepoDone.completeRefundWithLock('admin-1', 'ref-1', {
        refundRef: 'VCB-REF-1000',
      }),
    ).rejects.toThrow(ConflictException);

    // Chặn 404 khi không tìm thấy phiếu
    const managerNotFound = {
      findOne: vi.fn().mockResolvedValueOnce(null),
    };
    const dsNotFound = {
      transaction: vi.fn(
        (cb: (m: typeof managerNotFound) => Promise<unknown>) =>
          cb(managerNotFound),
      ),
    } as unknown as DataSource;
    const cmdRepoNotFound = new PaymentsCommandRepository(
      dsNotFound,
      {} as PaymentGatewayRegistry,
    );

    await expect(
      cmdRepoNotFound.completeRefundWithLock('admin-1', 'ref-missing', {
        refundRef: 'VCB-REF-1000',
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
