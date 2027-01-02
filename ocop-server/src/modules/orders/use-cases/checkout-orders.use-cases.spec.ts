import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  AccountStatus,
  ApprovalStatus,
  OrderPaymentStatus,
  Role,
  ShippingMethod,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { CartItem } from '../../cart/entities/cart-item.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { BuyerBusiness } from '../../users/entities/buyer-business.entity.js';
import { CheckoutController } from '../checkout.controller.js';
import { CheckoutQuote } from '../entities/checkout-quote.entity.js';
import { Order } from '../entities/order.entity.js';
import { SubOrderItem } from '../entities/sub-order-item.entity.js';
import { SubOrder } from '../entities/sub-order.entity.js';
import { OrdersController } from '../orders.controller.js';
import { OrdersCommandRepository } from '../repositories/orders-command.repository.js';
import type { OrdersQueryRepository } from '../repositories/orders-query.repository.js';
import { SHIPPING_CONFIG } from '../shipping/shipping.config.js';
import { ShippingCalculator } from '../shipping/shipping.calculator.js';
import { CreateOrderUseCase } from './create-order.use-case.js';

/**
 * File Unit Test cho Cụm 3 — Checkout Preview (#14) & Chốt đơn trừ kho FEFO (#15).
 *
 * Script này làm gì?
 * - Kiểm tra phân quyền `CheckoutController` & `OrdersController.createOrder` đều yêu cầu `Role.BUYER`.
 * - Kiểm tra `CreateOrderUseCase` bắt buộc `Idempotency-Key` đúng chuẩn UUID v4.
 * - Kiểm tra API #14: fallback địa chỉ/tọa độ từ `buyer_businesses` khi DTO bỏ trống,
 *   ném 400 nếu thiếu tọa độ Buyer hoặc tọa độ kho HTX, tính phí ship & lưu quote 10 phút.
 * - Kiểm tra API #15:
 *   + Idempotency replay (cùng Buyer trả lại đơn cũ) & xung đột (khác Buyer -> 409).
 *   + Kiểm tra quote hết hạn / đã dùng (409), giá thay đổi `PRICE_CHANGED` (409).
 *   + Sắp xếp `productIds` tăng dần chống Deadlock, trừ kho FEFO nối tiếp qua nhiều lô (`20 + 25 + 5 = 50`)
 *     với chung đơn giá sỉ bậc 50, đánh dấu `quote.isUsed = true` và xóa đúng `cart_items` đã đặt.
 */
function createChainQb(overrides: Record<string, unknown> = {}) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    innerJoinAndSelect: vi.fn(),
    select: vi.fn(),
    addSelect: vi.fn(),
    distinct: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    orderBy: vi.fn(),
    addOrderBy: vi.fn(),
    groupBy: vi.fn(),
    setLock: vi.fn(),
    getMany: vi.fn(),
    getRawMany: vi.fn(),
  };
  for (const fn of Object.values(qb)) {
    fn.mockReturnValue(qb);
  }
  Object.assign(qb, overrides);
  return qb;
}

describe('Checkout & FEFO Order Module (Cụm 3: #14–#15)', () => {
  it('kiểm tra metadata phân quyền @Roles(Role.BUYER) cho #14 và #15', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, CheckoutController)).toEqual([
      Role.BUYER,
    ]);
    const createOrderHandler = Object.getOwnPropertyDescriptor(
      OrdersController.prototype,
      'createOrder',
    )?.value as (...args: never[]) => unknown;
    expect(reflector.get<Role[]>(ROLES_KEY, createOrderHandler)).toEqual([
      Role.BUYER,
    ]);
  });

  it('API #15 CreateOrderUseCase: ném 400 nếu thiếu hoặc sai định dạng UUID v4 ở Idempotency-Key', async () => {
    const mockCommandRepo = {
      createOrderFromQuote: vi.fn(),
    };
    const useCase = new CreateOrderUseCase(
      mockCommandRepo as unknown as OrdersCommandRepository,
    );

    await expect(
      useCase.execute('buyer-1', undefined, {
        quoteId: '11111111-1111-4111-8111-111111111111',
        receiverName: 'Anh A',
        receiverPhone: '0909000111',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      useCase.execute('buyer-1', 'not-a-uuid', {
        quoteId: '11111111-1111-4111-8111-111111111111',
        receiverName: 'Anh A',
        receiverPhone: '0909000111',
      }),
    ).rejects.toThrow(BadRequestException);
    expect(mockCommandRepo.createOrderFromQuote).not.toHaveBeenCalled();
  });

  describe('API #14 createCheckoutPreviewQuote', () => {
    it('fallback địa chỉ & tọa độ từ buyer_businesses khi DTO bỏ trống và lưu báo giá 10 phút', async () => {
      const cartItemQb = createChainQb({
        getMany: vi.fn().mockResolvedValueOnce([
          {
            id: 'ci-1',
            productId: 'prod-1',
            quantity: 30,
            product: {
              id: 'prod-1',
              name: 'Dâu tây Đà Lạt',
              isActive: true,
              isPerishable: true,
              weightKg: 1,
              cooperative: {
                id: 'coop-dl',
                cooperativeName: 'HTX Đà Lạt',
                destLat: 11.9404,
                destLng: 108.4583,
                approvalStatus: ApprovalStatus.APPROVED,
                user: { accountStatus: AccountStatus.ACTIVE },
              },
            },
          },
          {
            id: 'ci-2',
            productId: 'prod-2',
            quantity: 12,
            product: {
              id: 'prod-2',
              name: 'Hồng treo gió',
              isActive: true,
              isPerishable: false,
              weightKg: 1,
              cooperative: {
                id: 'coop-dl',
                cooperativeName: 'HTX Đà Lạt',
                destLat: 11.9404,
                destLng: 108.4583,
                approvalStatus: ApprovalStatus.APPROVED,
                user: { accountStatus: AccountStatus.ACTIVE },
              },
            },
          },
        ]),
      });
      const certQb = createChainQb({
        getRawMany: vi
          .fn()
          .mockResolvedValueOnce([
            { productId: 'prod-1' },
            { productId: 'prod-2' },
          ]),
      });
      const batchQb = createChainQb({
        getRawMany: vi.fn().mockResolvedValueOnce([
          { productId: 'prod-1', availableStock: '100' },
          { productId: 'prod-2', availableStock: '50' },
        ]),
      });

      const savedQuote = {
        id: 'quote-1',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      };
      const quoteRepo = {
        create: vi.fn((data: unknown) => data),
        save: vi.fn().mockResolvedValueOnce(savedQuote),
      };

      const mockDataSource = {
        getRepository: vi.fn((entity: unknown) => {
          if (entity === BuyerBusiness) {
            return {
              findOne: vi.fn().mockResolvedValueOnce({
                userId: 'buyer-1',
                address: '123 Lê Lợi, Q.1, TP.HCM',
                destLat: 10.7769,
                destLng: 106.7009,
              }),
            };
          }
          if (entity === CartItem) {
            return { createQueryBuilder: vi.fn().mockReturnValue(cartItemQb) };
          }
          if (entity === WholesaleTier) {
            return {
              find: vi.fn().mockResolvedValueOnce([
                { productId: 'prod-1', minQuantity: 10, unitPrice: 160000 },
                { productId: 'prod-2', minQuantity: 5, unitPrice: 200000 },
              ]),
            };
          }
          if (entity === OcopCertificate) {
            return { createQueryBuilder: vi.fn().mockReturnValue(certQb) };
          }
          if (entity === ProductBatch) {
            return { createQueryBuilder: vi.fn().mockReturnValue(batchQb) };
          }
          if (entity === CheckoutQuote) {
            return quoteRepo;
          }
          throw new Error('Unexpected entity');
        }),
      };

      const repo = new OrdersCommandRepository(
        mockDataSource as unknown as DataSource,
        {} as OrdersQueryRepository,
        new ShippingCalculator(),
      );

      // 30 * 160k + 12 * 200k = 4,800k + 2,400k = 7,200,000; 42 kg -> ship = 94,000
      const res = await repo.createCheckoutPreviewQuote('buyer-1', {
        cartItemIds: ['ci-1', 'ci-2'],
      });

      expect(res).toMatchObject({
        quoteId: 'quote-1',
        subTotal: 7_200_000,
        shippingFee: 94_000,
        totalAmount: 7_294_000,
        shippingAddress: '123 Lê Lợi, Q.1, TP.HCM',
        provinceCode: null,
        destLat: 10.7769,
        destLng: 106.7009,
      });
      expect(res.subOrders[0]).toMatchObject({
        coopId: 'coop-dl',
        shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
        distanceKm: 300.5,
        totalWeightKg: 42,
        estimatedDays: 2,
        isHighShippingRatio: false,
        distanceSource: 'HAVERSINE_ESTIMATED',
        feeSource: 'ESTIMATED_SIMULATION',
        isFallback: false,
        shippingNote: SHIPPING_CONFIG.simulatedShippingNote,
      });
    });

    it('ném 400 MISSING_DELIVERY_COORDINATES khi cả DTO lẫn buyer_businesses đều thiếu tọa độ', async () => {
      const mockDataSource = {
        getRepository: vi.fn((entity: unknown) => {
          if (entity === BuyerBusiness) {
            return {
              findOne: vi.fn().mockResolvedValueOnce({
                userId: 'buyer-1',
                address: 'Quận 1, TP.HCM',
                destLat: null,
                destLng: null,
              }),
            };
          }
          if (entity === CartItem) {
            return {
              createQueryBuilder: vi
                .fn()
                .mockReturnValue(
                  createChainQb({ getMany: vi.fn().mockResolvedValueOnce([]) }),
                ),
            };
          }
          throw new Error('Unexpected entity');
        }),
      };

      const repo = new OrdersCommandRepository(
        mockDataSource as unknown as DataSource,
        {} as OrdersQueryRepository,
      );

      await expect(
        repo.createCheckoutPreviewQuote('buyer-1', {
          cartItemIds: ['ci-1'],
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('API #15 createOrderFromQuote', () => {
    const validQuoteSnapshot = {
      shippingAddress: '123 Lê Lợi, Q.1, TP.HCM',
      provinceCode: '79',
      destLat: 10.7769,
      destLng: 106.7009,
      subTotal: 4_250_000,
      shippingFee: 94_000,
      totalAmount: 4_344_000,
      subOrders: [
        {
          coopId: 'coop-1',
          cooperativeName: 'HTX Trà Tân Cương',
          subTotal: 4_250_000,
          shippingFee: 94_000,
          totalAmount: 4_344_000,
          shippingMethod: ShippingMethod.CONSOLIDATED_ROUTE,
          distanceKm: 300.5,
          totalWeightKg: 50,
          estimatedDays: 2,
          isHighShippingRatio: false,
          distanceSource: 'HAVERSINE_ESTIMATED' as const,
          feeSource: 'ESTIMATED_SIMULATION' as const,
          isFallback: false,
          shippingNote: SHIPPING_CONFIG.simulatedShippingNote,
          items: [
            {
              cartItemId: 'ci-1',
              productId: 'prod-a',
              productName: 'Trà Shan Tuyết',
              quantity: 50,
              unitPrice: 85_000,
              lineTotal: 4_250_000,
            },
          ],
        },
      ],
    };

    function createTxRepo(
      manager: Record<string, unknown>,
      existingByKey: Order | null = null,
      reloadedOrder: Order | null = null,
    ) {
      const mockQueryRepo = {
        findOrderDetailByIdempotencyKey: vi
          .fn()
          .mockResolvedValueOnce(existingByKey),
        findOrderDetailById: vi.fn().mockResolvedValueOnce(reloadedOrder),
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

    it('Idempotency: trùng key cùng Buyer trả lại đơn cũ; trùng key khác Buyer ném 409', async () => {
      const oldOrder = {
        id: 'order-old',
        buyerId: 'buyer-1',
        orderCode: 'OCOP-20261226-AAA111',
      } as Order;
      const { repo: repoReplay } = createTxRepo({}, oldOrder);

      const res = await repoReplay.createOrderFromQuote(
        'buyer-1',
        '11111111-1111-4111-8111-111111111111',
        {
          quoteId: 'quote-1',
          receiverName: 'Anh A',
          receiverPhone: '0909',
        },
      );
      expect(res).toBe(oldOrder);

      const { repo: repoConflict } = createTxRepo({}, {
        id: 'order-other',
        buyerId: 'other-buyer',
      } as Order);
      await expect(
        repoConflict.createOrderFromQuote(
          'buyer-1',
          '11111111-1111-4111-8111-111111111111',
          {
            quoteId: 'quote-1',
            receiverName: 'Anh A',
            receiverPhone: '0909',
          },
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('ném 404 / 403 / 409 khi quote không tồn tại, không chính chủ, đã dùng hoặc hết hạn 10 phút', async () => {
      const { repo: repoMissing } = createTxRepo({
        findOne: vi.fn().mockResolvedValueOnce(null),
      });
      await expect(
        repoMissing.createOrderFromQuote('buyer-1', 'key-1', {
          quoteId: 'q-missing',
          receiverName: 'A',
          receiverPhone: '0909',
        }),
      ).rejects.toThrow(NotFoundException);

      const { repo: repoForbidden } = createTxRepo({
        findOne: vi.fn().mockResolvedValueOnce({
          id: 'q-1',
          buyerId: 'other-buyer',
        }),
      });
      await expect(
        repoForbidden.createOrderFromQuote('buyer-1', 'key-1', {
          quoteId: 'q-1',
          receiverName: 'A',
          receiverPhone: '0909',
        }),
      ).rejects.toThrow(ForbiddenException);

      const { repo: repoUsed } = createTxRepo({
        findOne: vi.fn().mockResolvedValueOnce({
          id: 'q-1',
          buyerId: 'buyer-1',
          isUsed: true,
          expiresAt: new Date(Date.now() + 60_000),
        }),
      });
      await expect(
        repoUsed.createOrderFromQuote('buyer-1', 'key-1', {
          quoteId: 'q-1',
          receiverName: 'A',
          receiverPhone: '0909',
        }),
      ).rejects.toThrow(ConflictException);

      const { repo: repoExpired } = createTxRepo({
        findOne: vi.fn().mockResolvedValueOnce({
          id: 'q-1',
          buyerId: 'buyer-1',
          isUsed: false,
          expiresAt: new Date(Date.now() - 1_000),
        }),
      });
      await expect(
        repoExpired.createOrderFromQuote('buyer-1', 'key-1', {
          quoteId: 'q-1',
          receiverName: 'A',
          receiverPhone: '0909',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('ném 409 PRICE_CHANGED nếu giá sỉ thay đổi giữa lúc preview và lúc chốt đơn', async () => {
      const quote = {
        id: 'q-1',
        buyerId: 'buyer-1',
        isUsed: false,
        expiresAt: new Date(Date.now() + 60_000),
        snapshotJson: validQuoteSnapshot,
      };
      const productLockQb = createChainQb({ getMany: vi.fn().mockResolvedValueOnce([]) });
      const batchLockQb = createChainQb({ getMany: vi.fn().mockResolvedValueOnce([]) });
      const productDetailQb = createChainQb({
        getMany: vi.fn().mockResolvedValueOnce([
          {
            id: 'prod-a',
            isActive: true,
            cooperative: {
              approvalStatus: ApprovalStatus.APPROVED,
              user: { accountStatus: AccountStatus.ACTIVE },
            },
          },
        ]),
      });
      const certQb = createChainQb({
        getRawMany: vi.fn().mockResolvedValueOnce([{ productId: 'prod-a' }]),
      });

      let productQbCall = 0;
      const manager = {
        findOne: vi.fn().mockResolvedValueOnce(quote),
        find: vi
          .fn()
          .mockResolvedValueOnce([{ productId: 'prod-a', minQuantity: 50, unitPrice: 95_000 }]),
        createQueryBuilder: vi.fn((entity: unknown) => {
          if (entity === Product) {
            productQbCall += 1;
            return productQbCall === 1 ? productLockQb : productDetailQb;
          }
          if (entity === ProductBatch) return batchLockQb;
          if (entity === OcopCertificate) return certQb;
          throw new Error('Unexpected query builder');
        }),
      };

      const { repo } = createTxRepo(manager);
      await expect(
        repo.createOrderFromQuote('buyer-1', 'key-1', {
          quoteId: 'q-1',
          receiverName: 'Anh A',
          receiverPhone: '0909',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('trừ kho FEFO nối tiếp qua nhiều lô (20 + 25 + 5 = 50), giữ chung đơn giá bậc 50, đánh dấu quote.isUsed và xóa cart_items', async () => {
      const quote = {
        id: 'q-1',
        buyerId: 'buyer-1',
        isUsed: false,
        expiresAt: new Date(Date.now() + 60_000),
        snapshotJson: validQuoteSnapshot,
      };
      const batch1 = {
        id: 'b-1',
        productId: 'prod-a',
        remainingQty: 20,
      } as ProductBatch;
      const batch2 = {
        id: 'b-2',
        productId: 'prod-a',
        remainingQty: 25,
      } as ProductBatch;
      const batch3 = {
        id: 'b-3',
        productId: 'prod-a',
        remainingQty: 15,
      } as ProductBatch;

      const productLockQb = createChainQb({ getMany: vi.fn().mockResolvedValueOnce([]) });
      const batchLockQb = createChainQb({
        getMany: vi.fn().mockResolvedValueOnce([batch1, batch2, batch3]),
      });
      const productDetailQb = createChainQb({
        getMany: vi.fn().mockResolvedValueOnce([
          {
            id: 'prod-a',
            isActive: true,
            cooperative: {
              approvalStatus: ApprovalStatus.APPROVED,
              user: { accountStatus: AccountStatus.ACTIVE },
            },
          },
        ]),
      });
      const certQb = createChainQb({
        getRawMany: vi.fn().mockResolvedValueOnce([{ productId: 'prod-a' }]),
      });

      const savedSubOrderItems: unknown[] = [];
      const saveMock = vi.fn(async (entity: unknown, data: unknown) => {
        if (entity === Order) {
          return { ...(data as Record<string, unknown>), id: 'order-created' };
        }
        if (entity === SubOrder) {
          if (Array.isArray(data)) {
            return data.map((row, idx) => ({
              ...(row as Record<string, unknown>),
              id: `sub-created-${idx}`,
            }));
          }
          return { ...(data as Record<string, unknown>), id: 'sub-created' };
        }
        if (entity === SubOrderItem) {
          savedSubOrderItems.push(data);
        }
        return data;
      });
      const deleteMock = vi.fn().mockResolvedValueOnce({ affected: 1 });

      let productQbCall = 0;
      const manager = {
        findOne: vi
          .fn()
          .mockResolvedValueOnce(quote)
          .mockResolvedValueOnce({ id: 'cart-1', buyerId: 'buyer-1' }),
        find: vi.fn().mockResolvedValueOnce([
          { productId: 'prod-a', minQuantity: 10, unitPrice: 100_000 },
          { productId: 'prod-a', minQuantity: 50, unitPrice: 85_000 },
        ]),
        createQueryBuilder: vi.fn((entity: unknown) => {
          if (entity === Product) {
            productQbCall += 1;
            return productQbCall === 1 ? productLockQb : productDetailQb;
          }
          if (entity === ProductBatch) return batchLockQb;
          if (entity === OcopCertificate) return certQb;
          throw new Error('Unexpected query builder');
        }),
        create: vi.fn((_entity: unknown, data: unknown) => data),
        save: saveMock,
        delete: deleteMock,
      };

      const reloadedOrder = {
        id: 'order-created',
        buyerId: 'buyer-1',
        paymentStatus: OrderPaymentStatus.UNPAID,
        subOrders: [{ id: 'sub-created', orderStatus: SubOrderStatus.PENDING }],
      } as unknown as Order;

      const { repo } = createTxRepo(manager, null, reloadedOrder);
      const res = await repo.createOrderFromQuote('buyer-1', 'key-1', {
        quoteId: 'q-1',
        receiverName: 'Anh A',
        receiverPhone: '0909000111',
      });

      // Xác nhận trừ kho nối tiếp đúng qua 3 lô FEFO
      expect(batch1.remainingQty).toBe(0);
      expect(batch2.remainingQty).toBe(0);
      expect(batch3.remainingQty).toBe(10);

      // Xác nhận 3 dòng sub_order_items giữ nguyên đơn giá 85,000đ của tổng 50 hộp
      expect(savedSubOrderItems[0]).toEqual([
        expect.objectContaining({
          batchId: 'b-1',
          quantity: 20,
          unitPrice: 85_000,
          lineTotal: 1_700_000,
        }),
        expect.objectContaining({
          batchId: 'b-2',
          quantity: 25,
          unitPrice: 85_000,
          lineTotal: 2_125_000,
        }),
        expect.objectContaining({
          batchId: 'b-3',
          quantity: 5,
          unitPrice: 85_000,
          lineTotal: 425_000,
        }),
      ]);

      expect(quote.isUsed).toBe(true);
      expect(deleteMock).toHaveBeenCalledTimes(1);
      expect(res.id).toBe('order-created');
    });
  });
});
