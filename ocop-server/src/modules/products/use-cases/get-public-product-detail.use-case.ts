import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicProductDetail } from '../interfaces/public-product.interface.js';
import { PublicProductsQueryRepository } from '../repositories/public-products-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 sản phẩm OCOP công khai (`GET /api/v1/products/:productId`, API #8).
 * Trả 404 nếu sản phẩm không tồn tại, đang tắt mở bán, HTX bị khóa/chưa duyệt hoặc chứng nhận OCOP hết hạn.
 */
@Injectable()
export class GetPublicProductDetailUseCase {
  constructor(
    private readonly publicProductsQueryRepository: PublicProductsQueryRepository,
  ) {}

  async execute(productId: string): Promise<PublicProductDetail> {
    // Gọi repository truy vấn chi tiết kèm điều kiện mở bán, HTX hợp lệ và chứng nhận OCOP còn hạn
    const detail =
      await this.publicProductsQueryRepository.findPublicProductDetailById(
        productId,
      );

    // Không phân biệt lý do ẩn/khóa/hết hạn khi trả về Storefront: đều trả 404 để giấu sản phẩm không hợp lệ
    if (!detail) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm hoặc sản phẩm hiện không khả dụng',
      });
    }

    return detail;
  }
}
