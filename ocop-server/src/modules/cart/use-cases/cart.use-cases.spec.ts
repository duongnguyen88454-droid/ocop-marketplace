import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import {
  AccountStatus,
  ApprovalStatus,
  Role,
} from '../../../common/enums/index.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../../products/entities/product-image.entity.js';
import { WholesaleTier } from '../../products/entities/wholesale-tier.entity.js';
import { CartController } from '../cart.controller.js';
import { CartItem } from '../entities/cart-item.entity.js';
import { Cart } from '../entities/cart.entity.js';
import { CartCommandRepository } from '../repositories/cart-command.repository.js';
import { CartQueryRepository } from '../repositories/cart-query.repository.js';
import { AddCartItemUseCase } from './add-cart-item.use-case.js';
import { GetCartUseCase } from './get-cart.use-case.js';
import { RemoveCartItemUseCase } from './remove-cart-item.use-case.js';
import { UpdateCartItemUseCase } from './update-cart-item.use-case.js';

/**
 * File Unit Test cho Cụm 2 — Giỏ hàng B2B (`#10`–`#13`).
 *
 * Script này làm gì?
 * - Kiểm tra phân quyền `CartController` chỉ cho phép `Role.BUYER`.
 * - Kiểm tra `CartQueryRepository.buildCartResponseByBuyerId`:
 *   + Trả giỏ rỗng khi Buyer chưa có giỏ hàng.
 *   + Gom nhóm sản phẩm theo HTX, tính giá bậc thang động, gắn cờ `unavailableReason`
 *     (`COOPERATIVE_SUSPENDED`, `PRODUCT_UNAVAILABLE`, `BELOW_MOQ`, `OUT_OF_STOCK`)
 *     mà KHÔNG xóa ngầm khỏi DB, và chỉ cộng món hợp lệ vào `subtotal`.
 * - Kiểm tra `CartCommandRepository` (`addItem`, `updateItemQuantity`, `removeItem`)
 *   với đầy đủ mã lỗi 400 / 403 / 404 / 409 trong Transaction.
 */
function createChainQb(overrides: Record<string, unknown> = {}) {
  const qb: Record<string, ReturnType<typeof vi.fn>> = {
    insert: vi.fn(),
    into: vi.fn(),
    values: vi.fn(),
    orIgnore: vi.fn(),
    execute: vi.fn(),
    innerJoinAndSelect: vi.fn(),
    select: vi.fn(),
    addSelect: vi.fn(),
    distinct: vi.fn(),
    where: vi.fn(),
    andWhere: vi.fn(),
    orderBy: vi.fn(),
    groupBy: vi.fn(),
    setLock: vi.fn(),
    getOne: vi.fn(),
    getMany: vi.fn(),
    getRawOne: vi.fn(),
    getRawMany: vi.fn(),
  };
  for (const fn of Object.values(qb)) {
    fn.mockReturnValue(qb);
  }
  Object.assign(qb, overrides);
  return qb;
}

describe('Cart Module (Cụm 2: #10–#13)', () => {
  it('CartController: gắn @Roles(Role.BUYER) để chặn HTX/ADMIN với lỗi 403', () => {
    const reflector = new Reflector();
    const roles = reflector.get<Role[]>(ROLES_KEY, CartController);
    expect(roles).toEqual([Role.BUYER]);
  });

  describe('CartUseCases delegation', () => {
    const mockQueryRepo = { buildCartResponseByBuyerId: vi.fn() };
    const mockCommandRepo = {
      addItem: vi.fn(),
      updateItemQuantity: vi.fn(),
      removeItem: vi.fn(),
    };

    let getCartUseCase: GetCartUseCase;
    let addCartItemUseCase: AddCartItemUseCase;
    let updateCartItemUseCase: UpdateCartItemUseCase;
    let removeCartItemUseCase: RemoveCartItemUseCase;

    beforeEach(async () => {
      vi.clearAllMocks();
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          GetCartUseCase,
          AddCartItemUseCase,
          UpdateCartItemUseCase,
          RemoveCartItemUseCase,
          { provide: CartQueryRepository, useValue: mockQueryRepo },
          { provide: CartCommandRepository, useValue: mockCommandRepo },
        ],
      }).compile();

      getCartUseCase = module.get(GetCartUseCase);
      addCartItemUseCase = module.get(AddCartItemUseCase);
      updateCartItemUseCase = module.get(UpdateCartItemUseCase);
      removeCartItemUseCase = module.get(RemoveCartItemUseCase);
    });

    it('chuyển tiếp đúng tham số xuống repository', async () => {
      const emptyCart = { groups: [], totalItems: 0, estimatedSubtotal: 0 };
      mockQueryRepo.buildCartResponseByBuyerId.mockResolvedValueOnce(emptyCart);
      mockCommandRepo.addItem.mockResolvedValueOnce(emptyCart);
      mockCommandRepo.updateItemQuantity.mockResolvedValueOnce(emptyCart);
      mockCommandRepo.removeItem.mockResolvedValueOnce(emptyCart);

      expect(await getCartUseCase.execute('buyer-1')).toEqual(emptyCart);
      expect(
        await addCartItemUseCase.execute('buyer-1', {
          productId: 'prod-1',
          quantity: 10,
        }),
      ).toEqual(emptyCart);
      expect(
        await updateCartItemUseCase.execute('buyer-1', 'item-1', {
          quantity: 20,
        }),
      ).toEqual(emptyCart);
      expect(await removeCartItemUseCase.execute('buyer-1', 'item-1')).toEqual(
        emptyCart,
      );

      expect(mockCommandRepo.addItem).toHaveBeenCalledWith(
        'buyer-1',
        'prod-1',
        10,
      );
      expect(mockCommandRepo.updateItemQuantity).toHaveBeenCalledWith(
        'buyer-1',
        'item-1',
        20,
      );
      expect(mockCommandRepo.removeItem).toHaveBeenCalledWith(
        'buyer-1',
        'item-1',
      );
    });
  });

  describe('CartQueryRepository (#10)', () => {
    it('trả giỏ rỗng khi Buyer chưa từng tạo bản ghi carts', async () => {
      const emptyCartItemQb = createChainQb({
        innerJoin: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValueOnce([]),
      });
      emptyCartItemQb.innerJoin.mockReturnValue(emptyCartItemQb);
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          CartQueryRepository,
          {
            provide: getRepositoryToken(Cart),
            useValue: {},
          },
          {
            provide: getRepositoryToken(CartItem),
            useValue: {
              createQueryBuilder: vi.fn().mockReturnValue(emptyCartItemQb),
            },
          },
          { provide: getRepositoryToken(ProductImage), useValue: {} },
          { provide: getRepositoryToken(WholesaleTier), useValue: {} },
          { provide: getRepositoryToken(OcopCertificate), useValue: {} },
          { provide: getRepositoryToken(ProductBatch), useValue: {} },
        ],
      }).compile();

      const repo = module.get(CartQueryRepository);
      const res = await repo.buildCartResponseByBuyerId('buyer-new');
      expect(res).toEqual({
        groups: [],
        totalItems: 0,
        estimatedSubtotal: 0,
      });
    });

    it('gom nhóm theo HTX, tính giá bậc thang động, gắn cờ cảnh báo và chỉ cộng món hợp lệ vào subtotal', async () => {
      const cartItems = [
        {
          id: 'item-1',
          cartId: 'cart-1',
          productId: 'prod-ok',
          quantity: 20,
          product: {
            id: 'prod-ok',
            name: 'Trà Shan Tuyết',
            isActive: true,
            cooperative: {
              id: 'coop-1',
              cooperativeName: 'HTX Suối Giàng',
              approvalStatus: ApprovalStatus.APPROVED,
              user: { accountStatus: AccountStatus.ACTIVE },
            },
          },
        },
        {
          id: 'item-2',
          cartId: 'cart-1',
          productId: 'prod-out',
          quantity: 15,
          product: {
            id: 'prod-out',
            name: 'Mật ong rừng',
            isActive: true,
            cooperative: {
              id: 'coop-1',
              cooperativeName: 'HTX Suối Giàng',
              approvalStatus: ApprovalStatus.APPROVED,
              user: { accountStatus: AccountStatus.ACTIVE },
            },
          },
        },
        {
          id: 'item-3',
          cartId: 'cart-1',
          productId: 'prod-suspended',
          quantity: 10,
          product: {
            id: 'prod-suspended',
            name: 'Cà phê Arabica',
            isActive: true,
            cooperative: {
              id: 'coop-2',
              cooperativeName: 'HTX Bị Khóa',
              approvalStatus: ApprovalStatus.APPROVED,
              user: { accountStatus: AccountStatus.INACTIVE },
            },
          },
        },
      ];

      const cartItemQb = createChainQb({
        innerJoin: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValueOnce(cartItems),
      });
      cartItemQb.innerJoin.mockReturnValue(cartItemQb);
      const certQb = createChainQb({
        getRawMany: vi
          .fn()
          .mockResolvedValueOnce([
            { productId: 'prod-ok' },
            { productId: 'prod-out' },
            { productId: 'prod-suspended' },
          ]),
      });
      const batchQb = createChainQb({
        getRawMany: vi.fn().mockResolvedValueOnce([
          { productId: 'prod-ok', availableStock: '100' },
          { productId: 'prod-out', availableStock: '5' },
          { productId: 'prod-suspended', availableStock: '50' },
        ]),
      });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          CartQueryRepository,
          {
            provide: getRepositoryToken(Cart),
            useValue: {
              findOne: vi.fn().mockResolvedValueOnce({
                id: 'cart-1',
                buyerId: 'buyer-1',
              }),
            },
          },
          {
            provide: getRepositoryToken(CartItem),
            useValue: { createQueryBuilder: vi.fn().mockReturnValue(cartItemQb) },
          },
          {
            provide: getRepositoryToken(ProductImage),
            useValue: {
              find: vi.fn().mockResolvedValueOnce([
                {
                  productId: 'prod-ok',
                  imageUrl: 'https://img/tra.jpg',
                  sortOrder: 0,
                },
              ]),
            },
          },
          {
            provide: getRepositoryToken(WholesaleTier),
            useValue: {
              find: vi.fn().mockResolvedValueOnce([
                { productId: 'prod-ok', minQuantity: 5, unitPrice: 120000 },
                { productId: 'prod-ok', minQuantity: 20, unitPrice: 100000 },
                { productId: 'prod-out', minQuantity: 10, unitPrice: 90000 },
                { productId: 'prod-suspended', minQuantity: 5, unitPrice: 80000 },
              ]),
            },
          },
          {
            provide: getRepositoryToken(OcopCertificate),
            useValue: { createQueryBuilder: vi.fn().mockReturnValue(certQb) },
          },
          {
            provide: getRepositoryToken(ProductBatch),
            useValue: { createQueryBuilder: vi.fn().mockReturnValue(batchQb) },
          },
        ],
      }).compile();

      const repo = module.get(CartQueryRepository);
      const res = await repo.buildCartResponseByBuyerId('buyer-1');

      expect(res.totalItems).toBe(3);
      // Chỉ tính prod-ok (20 * 100,000 = 2,000,000); bỏ qua prod-out (OUT_OF_STOCK) và prod-suspended
      expect(res.estimatedSubtotal).toBe(2000000);
      expect(res.groups).toHaveLength(2);
      expect(res.groups[0]).toMatchObject({
        coopId: 'coop-1',
        subtotal: 2000000,
      });
      expect(res.groups[0].items[0]).toMatchObject({
        itemId: 'item-1',
        unitPrice: 100000,
        lineTotal: 2000000,
        isAvailable: true,
        unavailableReason: null,
      });
      expect(res.groups[0].items[1]).toMatchObject({
        itemId: 'item-2',
        isAvailable: false,
        unavailableReason: 'OUT_OF_STOCK',
      });
      expect(res.groups[1]).toMatchObject({
        coopId: 'coop-2',
        subtotal: 0,
      });
      expect(res.groups[1].items[0]).toMatchObject({
        itemId: 'item-3',
        isAvailable: false,
        unavailableReason: 'COOPERATIVE_SUSPENDED',
      });
    });
  });

  describe('CartCommandRepository (#11–#13)', () => {
    const sampleCartResponse = {
      groups: [],
      totalItems: 1,
      estimatedSubtotal: 1000000,
    };

    function setupCommandRepo(manager: Record<string, unknown>) {
      const mockQueryRepo = {
        buildCartResponseByBuyerId: vi.fn().mockResolvedValue(sampleCartResponse),
      };
      const mockDataSource = {
        transaction: vi.fn(
          async (cb: (m: Record<string, unknown>) => Promise<unknown>) =>
            cb(manager),
        ),
      };
      return {
        repo: new CartCommandRepository(
          mockDataSource as unknown as DataSource,
          mockQueryRepo as unknown as CartQueryRepository,
        ),
        mockQueryRepo,
      };
    }

    it('API #11: cộng dồn số lượng khi sản phẩm đã tồn tại trong giỏ và trả CartResponse', async () => {
      const insertQb = createChainQb();
      const productQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'prod-1' }),
      });
      const certQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'cert-1' }),
      });
      const batchQb = createChainQb({
        getRawOne: vi.fn().mockResolvedValueOnce({ availableStock: '100' }),
      });

      const existingItem = {
        id: 'item-1',
        cartId: 'cart-1',
        productId: 'prod-1',
        quantity: 10,
      };
      const saveMock = vi.fn().mockResolvedValueOnce({
        ...existingItem,
        quantity: 25,
      });

      const manager = {
        createQueryBuilder: vi.fn((entity?: unknown) => {
          if (!entity) return insertQb;
          if (entity === OcopCertificate) return certQb;
          if (entity === ProductBatch) return batchQb;
          return productQb;
        }),
        findOne: vi
          .fn()
          .mockResolvedValueOnce({ id: 'cart-1', buyerId: 'buyer-1' })
          .mockResolvedValueOnce(existingItem),
        find: vi
          .fn()
          .mockResolvedValueOnce([{ minQuantity: 5, unitPrice: 100000 }]),
        save: saveMock,
      };

      const { repo } = setupCommandRepo(manager);
      const res = await repo.addItem('buyer-1', 'prod-1', 15);

      expect(existingItem.quantity).toBe(25);
      expect(saveMock).toHaveBeenCalledWith(CartItem, existingItem);
      expect(res).toEqual(sampleCartResponse);
    });

    it('API #11: ném 400 BELOW_MOQ khi tổng số lượng thấp hơn MOQ', async () => {
      const insertQb = createChainQb();
      const productQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'prod-1' }),
      });
      const certQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'cert-1' }),
      });
      const batchQb = createChainQb({
        getRawOne: vi.fn().mockResolvedValueOnce({ availableStock: '100' }),
      });

      const manager = {
        createQueryBuilder: vi.fn((entity?: unknown) => {
          if (!entity) return insertQb;
          if (entity === OcopCertificate) return certQb;
          if (entity === ProductBatch) return batchQb;
          return productQb;
        }),
        findOne: vi
          .fn()
          .mockResolvedValueOnce({ id: 'cart-1', buyerId: 'buyer-1' })
          .mockResolvedValueOnce(null),
        find: vi
          .fn()
          .mockResolvedValueOnce([{ minQuantity: 10, unitPrice: 100000 }]),
      };

      const { repo } = setupCommandRepo(manager);
      await expect(repo.addItem('buyer-1', 'prod-1', 3)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('API #11: ném 409 OUT_OF_STOCK khi vượt tồn kho khả dụng', async () => {
      const insertQb = createChainQb();
      const productQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'prod-1' }),
      });
      const certQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({ id: 'cert-1' }),
      });
      const batchQb = createChainQb({
        getRawOne: vi.fn().mockResolvedValueOnce({ availableStock: '20' }),
      });

      const manager = {
        createQueryBuilder: vi.fn((entity?: unknown) => {
          if (!entity) return insertQb;
          if (entity === OcopCertificate) return certQb;
          if (entity === ProductBatch) return batchQb;
          return productQb;
        }),
        findOne: vi
          .fn()
          .mockResolvedValueOnce({ id: 'cart-1', buyerId: 'buyer-1' })
          .mockResolvedValueOnce({ quantity: 10 }),
        find: vi
          .fn()
          .mockResolvedValueOnce([{ minQuantity: 5, unitPrice: 100000 }]),
      };

      const { repo } = setupCommandRepo(manager);
      await expect(repo.addItem('buyer-1', 'prod-1', 15)).rejects.toThrow(
        ConflictException,
      );
    });

    it('API #12: ném 403 khi Buyer cập nhật dòng giỏ hàng thuộc Buyer khác', async () => {
      const itemQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({
          id: 'item-1',
          productId: 'prod-1',
          cart: { buyerId: 'other-buyer' },
        }),
      });
      const manager = {
        createQueryBuilder: vi.fn().mockReturnValue(itemQb),
      };

      const { repo } = setupCommandRepo(manager);
      await expect(
        repo.updateItemQuantity('buyer-1', 'item-1', 10),
      ).rejects.toThrow(ForbiddenException);
    });

    it('API #12: ném 409 khi sản phẩm trong giỏ đã ngừng kinh doanh', async () => {
      const itemQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({
          id: 'item-1',
          productId: 'prod-1',
          cart: { buyerId: 'buyer-1' },
        }),
      });
      const productQb = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce(null),
      });
      const manager = {
        createQueryBuilder: vi.fn((entity?: unknown) => {
          if (entity === CartItem) return itemQb;
          return productQb;
        }),
      };

      const { repo } = setupCommandRepo(manager);
      await expect(
        repo.updateItemQuantity('buyer-1', 'item-1', 10),
      ).rejects.toThrow(ConflictException);
    });

    it('API #13: xóa dòng giỏ hàng hợp lệ hoặc ném 404 nếu không tìm thấy', async () => {
      const deleteMock = vi.fn().mockResolvedValueOnce({ affected: 1 });
      const itemQbFound = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce({
          id: 'item-1',
          cart: { buyerId: 'buyer-1' },
        }),
      });
      const managerFound = {
        createQueryBuilder: vi.fn().mockReturnValue(itemQbFound),
        delete: deleteMock,
      };
      const { repo: repoFound } = setupCommandRepo(managerFound);
      expect(await repoFound.removeItem('buyer-1', 'item-1')).toEqual(
        sampleCartResponse,
      );
      expect(deleteMock).toHaveBeenCalledWith(CartItem, { id: 'item-1' });

      const itemQbMissing = createChainQb({
        getOne: vi.fn().mockResolvedValueOnce(null),
      });
      const { repo: repoMissing } = setupCommandRepo({
        createQueryBuilder: vi.fn().mockReturnValue(itemQbMissing),
      });
      await expect(repoMissing.removeItem('buyer-1', 'missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
