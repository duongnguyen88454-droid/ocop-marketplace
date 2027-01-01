import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SubOrderStatus } from '../../../common/enums/index.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import type { CreateReviewDto } from '../dto/create-review.dto.js';
import { Review } from '../entities/review.entity.js';
import type { ReviewResponse } from '../interfaces/review.interface.js';
import { mapReviewToResponse } from '../mappers/review.mapper.js';

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const record = error as { code?: unknown; driverError?: { code?: unknown } };
  return record.code === '23505' || record.driverError?.code === '23505';
}

/**
 * Repository chuyên trách truy vấn GHI (Command) cho đánh giá sau mua (`reviews`).
 * Tuân thủ thứ tự khóa dòng chuẩn chống Deadlock: `Order -> SubOrder -> Product`.
 */
@Injectable()
export class ReviewsCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Buyer gửi đánh giá 1-5 sao cho 1 sản phẩm thuộc đơn con đã giao (`DELIVERED`),
   * tự động tính lại `products.rating_avg` ngay trong Transaction.
   */
  async createReviewWithLock(
    buyerId: string,
    subOrderId: string,
    dto: CreateReviewDto,
  ): Promise<ReviewResponse> {
    const trimmedComment = dto.comment?.trim() || null;

    try {
      return await this.dataSource.transaction(async (manager) => {
        // Bước 1: Định vị orderId trước rồi khóa theo thứ tự `Order -> SubOrder`
        const subMeta = await manager.findOne(SubOrder, {
          select: { id: true, orderId: true },
          where: { id: subOrderId },
        });
        if (!subMeta) {
          throw new NotFoundException({
            code: 'SUB_ORDER_NOT_FOUND',
            message: 'Không tìm thấy đơn hàng con',
          });
        }

        const order = await manager.findOne(Order, {
          where: { id: subMeta.orderId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!order) {
          throw new NotFoundException({
            code: 'ORDER_NOT_FOUND',
            message: 'Không tìm thấy đơn hàng tổng của đơn con này',
          });
        }
        if (order.buyerId !== buyerId) {
          throw new ForbiddenException({
            code: 'SUB_ORDER_FORBIDDEN',
            message: 'Bạn không có quyền đánh giá đơn hàng của người mua khác',
          });
        }

        const subOrder = await manager.findOne(SubOrder, {
          where: { id: subOrderId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!subOrder) {
          throw new NotFoundException({
            code: 'SUB_ORDER_NOT_FOUND',
            message: 'Không tìm thấy đơn hàng con',
          });
        }
        if (subOrder.orderStatus !== SubOrderStatus.DELIVERED) {
          throw new ConflictException({
            code: 'SUB_ORDER_NOT_DELIVERED',
            message:
              'Chỉ có thể đánh giá sản phẩm sau khi đơn hàng con đã giao (DELIVERED)',
          });
        }

        // Bước 2: Kiểm tra sản phẩm có thực sự nằm trong đơn con và chưa được đánh giá trùng
        const matchedItem = await manager.findOne(SubOrderItem, {
          select: { id: true },
          where: { subOrderId, productId: dto.productId },
        });
        if (!matchedItem) {
          throw new BadRequestException({
            code: 'PRODUCT_NOT_IN_SUB_ORDER',
            message: 'Sản phẩm được chọn không nằm trong đơn hàng con này',
          });
        }

        const existingReview = await manager.findOne(Review, {
          where: { subOrderId, productId: dto.productId },
        });
        if (existingReview) {
          throw new ConflictException({
            code: 'REVIEW_ALREADY_EXISTS',
            message: 'Bạn đã đánh giá sản phẩm này cho đơn hàng con này rồi',
          });
        }

        // Bước 3: Khóa `Product`, lưu `Review` và cập nhật atomic `products.rating_avg`
        const product = await manager.findOne(Product, {
          where: { id: dto.productId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product) {
          throw new NotFoundException({
            code: 'PRODUCT_NOT_FOUND',
            message: 'Không tìm thấy sản phẩm để cập nhật điểm đánh giá',
          });
        }

        const savedReview = await manager.save(
          Review,
          manager.create(Review, {
            subOrderId,
            productId: dto.productId,
            buyerId,
            rating: dto.rating,
            comment: trimmedComment,
          }),
        );

        const avgRaw = await manager
          .createQueryBuilder(Review, 'r')
          .select('COALESCE(AVG(r.rating), 0)', 'avgRating')
          .where('r.productId = :productId', { productId: dto.productId })
          .getRawOne<{ avgRating: string | number }>();

        product.ratingAvg =
          Math.round(Number(avgRaw?.avgRating ?? dto.rating) * 100) / 100;
        await manager.save(Product, product);

        const reloaded = await manager.findOne(Review, {
          where: { id: savedReview.id },
          relations: { buyer: true },
        });

        return mapReviewToResponse(reloaded ?? savedReview);
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException({
          code: 'REVIEW_ALREADY_EXISTS',
          message: 'Bạn đã đánh giá sản phẩm này cho đơn hàng con này rồi',
        });
      }
      throw error;
    }
  }
}
