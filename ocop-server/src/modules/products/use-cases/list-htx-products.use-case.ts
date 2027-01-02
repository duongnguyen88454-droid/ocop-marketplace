import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListHtxProductsQueryDto } from '../dto/list-htx-products.query.dto.js';
import type { HtxProductSummary } from '../interfaces/htx-product.interface.js';
import { toHtxProductSummary } from '../mappers/product.mapper.js';
import { ProductsQueryRepository } from '../repositories/products-query.repository.js';

/**
 * Use Case: Lấy danh sách sản phẩm thuộc HTX đang đăng nhập (`GET /api/v1/htx/products`).
 * Nhận trực tiếp `coopId` từ `ApprovedHtxGuard` (`@CurrentCooperative()`).
 */
@Injectable()
export class ListHtxProductsUseCase {
  constructor(
    private readonly productsQueryRepository: ProductsQueryRepository,
  ) {}

  async execute(
    coopId: string,
    query: ListHtxProductsQueryDto,
  ): Promise<PaginatedResult<HtxProductSummary>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 8;

    const {
      products,
      total,
      tiersByProductId,
      latestCertByProductId,
      thumbnailByProductId,
    } = await this.productsQueryRepository.findHtxProducts({
      coopId,
      keyword: query.keyword?.trim() || undefined,
      isActive: query.isActive,
      certificateStatus: query.certificateStatus,
      page,
      limit,
    });

    return {
      items: products.map((product) =>
        toHtxProductSummary(
          product,
          tiersByProductId.get(product.id) ?? [],
          latestCertByProductId.get(product.id) ?? null,
          thumbnailByProductId.get(product.id) ?? null,
        ),
      ),
      page,
      total,
    };
  }
}
