import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { CreateHtxProductDto } from '../dto/create-htx-product.dto.js';
import { validateAndSortWholesaleTiers } from '../dto/wholesale-tier.dto.js';
import type { CreateHtxProductResponse } from '../interfaces/htx-product.interface.js';
import { toCreateHtxProductResponse } from '../mappers/product.mapper.js';
import { ProductsCommandRepository } from '../repositories/products-command.repository.js';
import { ProductsQueryRepository } from '../repositories/products-query.repository.js';

/**
 * Use Case: HTX chỉnh sửa trọn gói thông tin sản phẩm, ảnh, bảng giá sỉ và nộp lại chứng nhận OCOP
 * (`PUT /api/v1/htx/products/:productId/resubmit`).
 * Chỉ áp dụng khi chứng nhận OCOP mới nhất bị REJECTED hoặc EXPIRED.
 */
@Injectable()
export class ResubmitHtxProductUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsQueryRepository: ProductsQueryRepository,
    private readonly productsCommandRepository: ProductsCommandRepository,
  ) {}

  async execute(
    userId: string,
    productId: string,
    dto: CreateHtxProductDto,
  ): Promise<CreateHtxProductResponse> {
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
        message: 'Bạn không có quyền nộp lại sản phẩm của hợp tác xã khác',
      });
    }

    const sortedTiers = validateAndSortWholesaleTiers(dto.tiers);

    const issueDate = dto.certificate.issueDate.slice(0, 10);
    const expiryDate = dto.certificate.expiryDate.slice(0, 10);
    if (expiryDate <= issueDate) {
      throw new BadRequestException({
        code: 'INVALID_CERTIFICATE_DATE_RANGE',
        message: 'Ngày hết hạn chứng nhận OCOP phải lớn hơn ngày cấp',
      });
    }

    const { product, images, tiers, certificate } =
      await this.productsCommandRepository.resubmitProductWithRelations(productId, {
        name: dto.name,
        description: dto.description,
        images: dto.images,
        isPerishable: dto.isPerishable,
        weightKg: dto.weightKg,
        tiers: sortedTiers,
        certificate: {
          starRating: Number(dto.certificate.starRating),
          decisionNumber: dto.certificate.decisionNumber,
          issueDate,
          expiryDate,
          certFileUrl: dto.certificate.certFileUrl,
        },
      });

    return toCreateHtxProductResponse(product, images, tiers, certificate);
  }
}

