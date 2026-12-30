import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CollectionsQueryRepository } from '../../collections/repositories/collections-query.repository.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { HtxProductDetail } from '../interfaces/htx-product.interface.js';
import { toHtxProductDetail } from '../mappers/product.mapper.js';
import { ProductsQueryRepository } from '../repositories/products-query.repository.js';

/**
 * Use Case: Xem chi tiết 1 sản phẩm thuộc HTX đang đăng nhập (`GET /api/v1/htx/products/:productId`).
 * Kiểm tra sản phẩm tồn tại (404) và thuộc đúng HTX sở hữu (403).
 */
@Injectable()
export class GetHtxProductDetailUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
    private readonly collectionsQueryRepository: CollectionsQueryRepository,
  ) {}

  async execute(userId: string, productId: string): Promise<HtxProductDetail> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const bundle =
      await this.productsQueryRepository.findProductDetailById(productId);
    if (!bundle) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm',
      });
    }

    if (bundle.product.coopId !== cooperative.id) {
      throw new ForbiddenException({
        code: 'PRODUCT_FORBIDDEN',
        message: 'Bạn không có quyền xem sản phẩm của hợp tác xã khác',
      });
    }

    const campaignLock =
      await this.collectionsQueryRepository.findActiveLockForProduct(productId);

    return {
      ...toHtxProductDetail(
        bundle.product,
        bundle.images,
        bundle.tiers,
        bundle.latestCertificate,
      ),
      campaignLock,
    };
  }
}

