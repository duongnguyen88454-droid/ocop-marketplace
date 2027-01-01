import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Order } from '../orders/entities/order.entity.js';
import { SubOrderItem } from '../orders/entities/sub-order-item.entity.js';
import { SubOrder } from '../orders/entities/sub-order.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { ProductReviewsController } from './controllers/product-reviews.controller.js';
import { SubOrderReviewsController } from './controllers/sub-order-reviews.controller.js';
import { Review } from './entities/review.entity.js';
import { ReviewsCommandRepository } from './repositories/reviews-command.repository.js';
import { ReviewsQueryRepository } from './repositories/reviews-query.repository.js';
import { CreateReviewUseCase } from './use-cases/create-review.use-case.js';
import { ListProductReviewsUseCase } from './use-cases/list-product-reviews.use-case.js';

/**
 * Module Đánh giá sản phẩm sau mua (`POST /api/v1/sub-orders/:subOrderId/reviews`, `GET /api/v1/products/:productId/reviews`).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Review, Order, SubOrder, SubOrderItem, Product]),
    AuthModule,
    UsersModule,
  ],
  controllers: [SubOrderReviewsController, ProductReviewsController],
  providers: [
    ReviewsQueryRepository,
    ReviewsCommandRepository,
    CreateReviewUseCase,
    ListProductReviewsUseCase,
  ],
  exports: [TypeOrmModule, ReviewsQueryRepository, ReviewsCommandRepository],
})
export class ReviewsModule {}
