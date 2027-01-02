import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ListProductReviewsQueryDto } from '../dto/list-product-reviews.query.dto.js';
import { Review } from '../entities/review.entity.js';
import type {
  ProductReviewsListResponse,
  ProductReviewSummary,
} from '../interfaces/review.interface.js';
import { mapReviewToResponse } from '../mappers/review.mapper.js';

/**
 * Repository chuyên trách truy vấn ĐỌC (Query) đánh giá sản phẩm (`GET /api/v1/products/:productId/reviews`).
 */
@Injectable()
export class ReviewsQueryRepository {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
  ) {}

  async listProductReviews(
    productId: string,
    query: ListProductReviewsQueryDto,
  ): Promise<ProductReviewsListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sort = query.sort ?? 'newest';

    const qb = this.reviewRepo
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.buyer', 'buyer')
      .where('review.productId = :productId', { productId });

    switch (sort) {
      case 'high':
        qb.orderBy('review.rating', 'DESC').addOrderBy(
          'review.createdAt',
          'DESC',
        );
        break;
      case 'low':
        qb.orderBy('review.rating', 'ASC').addOrderBy(
          'review.createdAt',
          'DESC',
        );
        break;
      case 'newest':
      default:
        qb.orderBy('review.createdAt', 'DESC');
        break;
    }

    qb.skip((page - 1) * limit).take(limit);

    const [[rows, total], aggRaw] = await Promise.all([
      qb.getManyAndCount(),
      this.reviewRepo
        .createQueryBuilder('review')
        .select('COALESCE(AVG(review.rating), 0)', 'averageRating')
        .addSelect('COUNT(review.id)', 'totalReviews')
        .addSelect(
          'COALESCE(SUM(CASE WHEN review.rating = 5 THEN 1 ELSE 0 END), 0)',
          'fiveStarCount',
        )
        .where('review.productId = :productId', { productId })
        .getRawOne<{
          averageRating: string | number;
          totalReviews: string | number;
          fiveStarCount: string | number;
        }>(),
    ]);

    const totalReviews = Number(aggRaw?.totalReviews ?? 0);
    const fiveStarCount = Number(aggRaw?.fiveStarCount ?? 0);
    const averageRating =
      totalReviews > 0
        ? Math.round(Number(aggRaw?.averageRating ?? 0) * 100) / 100
        : 0;
    const fiveStarRate =
      totalReviews > 0
        ? Math.round((fiveStarCount / totalReviews) * 10000) / 100
        : 0;

    const summary: ProductReviewSummary = {
      averageRating,
      totalReviews,
      fiveStarCount,
      fiveStarRate,
    };

    return {
      items: rows.map(mapReviewToResponse),
      page,
      total,
      summary,
    };
  }
}
