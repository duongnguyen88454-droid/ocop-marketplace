import { ForbiddenException, Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { ListHtxProductsQueryDto } from '../dto/list-htx-products.query.dto.js';
import type { HtxProductSummary } from '../interfaces/htx-product.interface.js';
import { toHtxProductSummary } from '../mappers/product.mapper.js';
import { ProductsQueryRepository } from '../repositories/products-query.repository.js';

/**
 * Use Case: Lấy danh sách sản phẩm thuộc HTX đang đăng nhập (`GET /api/v1/htx/products`).
 * Chỉ trả dữ liệu nhẹ (không kèm ảnh Base64) cùng bảng giá sỉ WholesaleTier và trạng thái OCOP mới nhất.
 */
@Injectable()
export class ListHtxProductsUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
  ) { }

  async execute(
    userId: string,
    query: ListHtxProductsQueryDto,
  ): Promise<PaginatedResult<HtxProductSummary>> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 8;

    const {
      products,
      total,
      tiersByProductId,
      latestCertByProductId,
      thumbnailByProductId,
    } = await this.productsQueryRepository.findHtxProducts({
        coopId: cooperative.id,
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

