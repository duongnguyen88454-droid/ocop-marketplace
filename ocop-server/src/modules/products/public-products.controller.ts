import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import type { PaginatedResult } from '../../common/dto/index.js';
import { ListPublicProductsQueryDto } from './dto/list-public-products.query.dto.js';
import type {
  PublicProductCard,
  PublicProductDetail,
} from './interfaces/public-product.interface.js';
import { GetPublicProductDetailUseCase } from './use-cases/get-public-product-detail.use-case.js';
import { ListPublicProductsUseCase } from './use-cases/list-public-products.use-case.js';

/**
 * Controller công khai cho Storefront Buyer (`/api/v1/products`).
 * Không gắn `JwtAuthGuard` để khách vãng lai cũng xem được danh mục và chi tiết sản phẩm OCOP.
 */
@Controller('products')
export class PublicProductsController {
  constructor(
    private readonly listPublicProductsUseCase: ListPublicProductsUseCase,
    private readonly getPublicProductDetailUseCase: GetPublicProductDetailUseCase,
  ) {}

  // API #7: GET /api/v1/products?keyword=...&ocopStar=...&provinceCode=...&page=1&limit=12
  @Get()
  listPublicProducts(
    @Query() query: ListPublicProductsQueryDto,
  ): Promise<PaginatedResult<PublicProductCard>> {
    return this.listPublicProductsUseCase.execute(query);
  }

  // API #8: GET /api/v1/products/:productId
  @Get(':productId')
  getPublicProductDetail(
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<PublicProductDetail> {
    return this.getPublicProductDetailUseCase.execute(productId);
  }
}
