import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { Role } from '../../../common/enums/index.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import type { User } from '../../users/entities/user.entity.js';
import { CreateReviewDto } from '../dto/create-review.dto.js';
import type { ReviewResponse } from '../interfaces/review.interface.js';
import { CreateReviewUseCase } from '../use-cases/create-review.use-case.js';

/**
 * Controller đánh giá sản phẩm sau mua dành cho Buyer (`/api/v1/sub-orders/:subOrderId/reviews`).
 * Chuỗi Guard: `JwtAuthGuard` -> `RolesGuard(Role.BUYER)`.
 */
@Controller('sub-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.BUYER)
export class SubOrderReviewsController {
  constructor(private readonly createReviewUseCase: CreateReviewUseCase) {}

  // POST /api/v1/sub-orders/:subOrderId/reviews (201 Created — Buyer đánh giá 1-5 sao & cập nhật products.rating_avg)
  @Post(':subOrderId/reviews')
  @HttpCode(HttpStatus.CREATED)
  createReview(
    @CurrentUser() user: User,
    @Param('subOrderId', ParseUUIDPipe) subOrderId: string,
    @Body() dto: CreateReviewDto,
  ): Promise<ReviewResponse> {
    return this.createReviewUseCase.execute(user.id, subOrderId, dto);
  }
}
