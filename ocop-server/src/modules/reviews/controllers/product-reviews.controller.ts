import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ListProductReviewsQueryDto } from '../dto/list-product-reviews.query.dto.js';
import type { ProductReviewsListResponse } from '../interfaces/review.interface.js';
import { ListProductReviewsUseCase } from '../use-cases/list-product-reviews.use-case.js';

/**
 * Controller công khai xem danh sách & thống kê đánh giá của sản phẩm (`/api/v1/products/:productId/reviews`).
 */
@Controller('products')
export class ProductReviewsController {
  constructor(
    private readonly listProductReviewsUseCase: ListProductReviewsUseCase,
  ) {}

  // GET /api/v1/products/:productId/reviews?sort=newest|high|low&page=1&limit=10
  @Get(':productId/reviews')
  listProductReviews(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query() query: ListProductReviewsQueryDto,
  ): Promise<ProductReviewsListResponse> {
    return this.listProductReviewsUseCase.execute(productId, query);
  }
}
