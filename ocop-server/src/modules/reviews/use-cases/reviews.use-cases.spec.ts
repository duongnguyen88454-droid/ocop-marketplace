import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { DataSource, Repository } from 'typeorm';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator.js';
import { Role, SubOrderStatus } from '../../../common/enums/index.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { SubOrderReviewsController } from '../controllers/sub-order-reviews.controller.js';
import { Review } from '../entities/review.entity.js';
import { ReviewsCommandRepository } from '../repositories/reviews-command.repository.js';
import { ReviewsQueryRepository } from '../repositories/reviews-query.repository.js';

describe('Chặng 1 Dashboard: Module Reviews (`reviews`)', () => {
  it('kiểm tra SubOrderReviewsController gắn @Roles(Role.BUYER)', () => {
    const reflector = new Reflector();
    expect(reflector.get<Role[]>(ROLES_KEY, SubOrderReviewsController)).toEqual(
      [Role.BUYER],
    );
  });

  it('createReviewWithLock: lưu đánh giá khi đơn đã DELIVERED và cập nhật atomic products.ratingAvg', async () => {
    const now = new Date();
    const order = { id: 'ord-1', buyerId: 'buyer-1' } as Order;
    const subOrder = {
      id: 'sub-1',
      orderId: 'ord-1',
      orderStatus: SubOrderStatus.DELIVERED,
    } as SubOrder;
    const product = {
      id: 'prod-1',
      ratingAvg: 0,
    } as Product;

    const avgQb = {
      select: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getRawOne: vi.fn().mockResolvedValueOnce({ avgRating: '4.5' }),
    };

    const reviewPayloadBase = {
      id: 'rev-1',
      subOrderId: 'sub-1',
      productId: 'prod-1',
      buyerId: 'buyer-1',
      rating: 5,
      comment: 'Trà thơm, đóng gói kỹ',
      createdAt: now,
      updatedAt: now,
      buyer: { fullName: 'Công ty An Phú' },
    };

    const manager = {
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' }) // SubOrder lookup
        .mockResolvedValueOnce(order) // Order lock
        .mockResolvedValueOnce(subOrder) // SubOrder lock
        .mockResolvedValueOnce({ id: 'soi-1' }) // SubOrderItem check
        .mockResolvedValueOnce(null) // existing Review
        .mockResolvedValueOnce(product) // Product lock
        .mockResolvedValueOnce(reviewPayloadBase), // reload Review
      create: vi.fn((_entity, payload) => payload),
      save: vi.fn(async (entity, payload) => {
        if (entity === Review) {
          return {
            ...(payload as Record<string, unknown>),
            id: 'rev-1',
            createdAt: now,
            updatedAt: now,
          };
        }
        return payload;
      }),
      createQueryBuilder: vi.fn(() => avgQb),
    };

    const ds = {
      transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const cmdRepo = new ReviewsCommandRepository(ds);
    const res = await cmdRepo.createReviewWithLock('buyer-1', 'sub-1', {
      productId: 'prod-1',
      rating: 5,
      comment: '  Trà thơm, đóng gói kỹ  ',
    });

    expect(product.ratingAvg).toBe(4.5);
    expect(res.rating).toBe(5);
    expect(res.comment).toBe('Trà thơm, đóng gói kỹ');
    expect(res.buyerName).toBe('Công ty An Phú');
  });

  it('createReviewWithLock: chặn 403 khác Buyer, 409 chưa DELIVERED, 400 sản phẩm không nằm trong đơn, 409 đánh giá trùng', async () => {
    const buildRepo = (manager: Record<string, unknown>) =>
      new ReviewsCommandRepository({
        transaction: vi.fn((cb: (m: typeof manager) => Promise<unknown>) =>
          cb(manager),
        ),
      } as unknown as DataSource);

    // 403 khác Buyer
    const repo403 = buildRepo({
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'other-buyer' }),
    });
    await expect(
      repo403.createReviewWithLock('buyer-1', 'sub-1', {
        productId: 'prod-1',
        rating: 5,
      }),
    ).rejects.toThrow(ForbiddenException);

    // 409 chưa DELIVERED
    const repoNotDelivered = buildRepo({
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-1' })
        .mockResolvedValueOnce({
          id: 'sub-1',
          orderStatus: SubOrderStatus.SHIPPING,
        }),
    });
    await expect(
      repoNotDelivered.createReviewWithLock('buyer-1', 'sub-1', {
        productId: 'prod-1',
        rating: 5,
      }),
    ).rejects.toThrow(ConflictException);

    // 400 sản phẩm không nằm trong đơn con
    const repoNotInOrder = buildRepo({
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-1' })
        .mockResolvedValueOnce({
          id: 'sub-1',
          orderStatus: SubOrderStatus.DELIVERED,
        })
        .mockResolvedValueOnce(null),
    });
    await expect(
      repoNotInOrder.createReviewWithLock('buyer-1', 'sub-1', {
        productId: 'prod-stranger',
        rating: 5,
      }),
    ).rejects.toThrow(BadRequestException);

    // 409 đánh giá trùng
    const repoDup = buildRepo({
      findOne: vi
        .fn()
        .mockResolvedValueOnce({ id: 'sub-1', orderId: 'ord-1' })
        .mockResolvedValueOnce({ id: 'ord-1', buyerId: 'buyer-1' })
        .mockResolvedValueOnce({
          id: 'sub-1',
          orderStatus: SubOrderStatus.DELIVERED,
        })
        .mockResolvedValueOnce({ id: 'soi-1' } as SubOrderItem)
        .mockResolvedValueOnce({ id: 'rev-existing' }),
    });
    await expect(
      repoDup.createReviewWithLock('buyer-1', 'sub-1', {
        productId: 'prod-1',
        rating: 4,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('ReviewsQueryRepository.listProductReviews: trả danh sách kèm averageRating và fiveStarRate chuẩn', async () => {
    const now = new Date();
    const listQb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValueOnce([
        [
          {
            id: 'rev-1',
            subOrderId: 'sub-1',
            productId: 'prod-1',
            buyerId: 'buyer-1',
            buyer: { fullName: 'Đại lý Minh Tâm' },
            rating: 5,
            comment: 'Rất tốt',
            createdAt: now,
            updatedAt: now,
          },
        ],
        4,
      ]),
    };

    const aggQb = {
      select: vi.fn().mockReturnThis(),
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getRawOne: vi.fn().mockResolvedValueOnce({
        averageRating: '4.75',
        totalReviews: '4',
        fiveStarCount: '3',
      }),
    };

    let qbCount = 0;
    const reviewRepo = {
      createQueryBuilder: vi.fn(() => {
        qbCount += 1;
        return qbCount === 1 ? listQb : aggQb;
      }),
    } as unknown as Repository<Review>;

    const queryRepo = new ReviewsQueryRepository(reviewRepo);
    const res = await queryRepo.listProductReviews('prod-1', {
      sort: 'high',
      page: 1,
      limit: 10,
    });

    expect(res.total).toBe(4);
    expect(res.summary).toEqual({
      averageRating: 4.75,
      totalReviews: 4,
      fiveStarCount: 3,
      fiveStarRate: 75,
    });
    expect(res.items[0].buyerName).toBe('Đại lý Minh Tâm');
  });
});
