import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CollectionsQueryRepository } from '../../collections/repositories/collections-query.repository.js';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { UpdateHtxProductDto } from '../dto/update-htx-product.dto.js';
import { validateAndSortWholesaleTiers } from '../dto/wholesale-tier.dto.js';
import type { ProductResponse } from '../interfaces/htx-product.interface.js';
import { toProductResponse } from '../mappers/product.mapper.js';
import { ProductsCommandRepository } from '../repositories/products-command.repository.js';
import { ProductsQueryRepository } from '../repositories/products-query.repository.js';

/**
 * Use Case: HTX cập nhật thông tin sản phẩm, ảnh, bảng giá sỉ hoặc ẩn/mở bán
 * (`PATCH /api/v1/htx/products/:productId`).
 * - Chặn bật `isActive = true` (409 Conflict) nếu chưa có chứng nhận OCOP `APPROVED` còn hạn.
 * - Nếu truyền `tiers`, kiểm tra hợp lệ và thay thế trọn bộ bảng giá sỉ trong cùng Transaction.
 */
@Injectable()
export class UpdateHtxProductUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
    private readonly productsCommandRepository: ProductsCommandRepository,
    private readonly collectionsQueryRepository: CollectionsQueryRepository,
  ) {}

  async execute(
    userId: string,
    productId: string,
    dto: UpdateHtxProductDto,
  ): Promise<ProductResponse> {
    const cooperative =
      await this.cooperativesQueryRepository.findByUserId(userId);
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    const existing = await this.productsQueryRepository.findById(productId);
    if (!existing) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Không tìm thấy sản phẩm',
      });
    }

    if (existing.coopId !== cooperative.id) {
      throw new ForbiddenException({
        code: 'PRODUCT_FORBIDDEN',
        message: 'Bạn không có quyền sửa sản phẩm của hợp tác xã khác',
      });
    }

    // Khóa toàn bộ chỉnh sửa sản phẩm khi đang ở trạng thái PENDING hoặc APPROVED trong chiến dịch chưa kết thúc
    const activeLock =
      await this.collectionsQueryRepository.findActiveLockForProduct(productId);
    if (activeLock) {
      const unlockDate = new Date(activeLock.unlockAt).toLocaleDateString(
        'vi-VN',
      );
      const statusText =
        activeLock.status === 'PENDING'
          ? 'đang chờ duyệt tham gia'
          : 'đang tham gia';
      throw new ConflictException({
        code: 'PRODUCT_LOCKED_IN_CAMPAIGN',
        message: `Sản phẩm ${statusText} chiến dịch "${activeLock.collectionTitle}", tạm khóa chỉnh sửa đến hết ngày ${unlockDate}`,
        details: activeLock,
      });
    }

    if (dto.isActive === true) {
      const hasValidCert =
        await this.productsQueryRepository.hasValidApprovedCertificate(
          productId,
        );
      if (!hasValidCert) {
        throw new ConflictException({
          code: 'PRODUCT_CERTIFICATE_NOT_VALID',
          message:
            'Không thể mở bán sản phẩm khi chưa có chứng nhận OCOP được duyệt còn hiệu lực',
        });
      }
    }

    const sortedTiers =
      dto.tiers !== undefined
        ? validateAndSortWholesaleTiers(dto.tiers)
        : undefined;

    const { product, images, tiers } =
      await this.productsCommandRepository.updateProductWithImages(productId, {
        name: dto.name,
        description: dto.description,
        images: dto.images,
        isPerishable: dto.isPerishable,
        weightKg: dto.weightKg,
        isActive: dto.isActive,
        tiers: sortedTiers,
      });

    return toProductResponse(product, images, tiers);
  }
}
