import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { CooperativesQueryRepository } from '../../cooperatives/repositories/cooperatives-query.repository.js';
import type { CreateHtxProductDto } from '../dto/create-htx-product.dto.js';
import { validateAndSortWholesaleTiers } from '../dto/wholesale-tier.dto.js';
import type { CreateHtxProductResponse } from '../interfaces/htx-product.interface.js';
import { toCreateHtxProductResponse } from '../mappers/product.mapper.js';
import { ProductsCommandRepository } from '../repositories/products-command.repository.js';

/**
 * Use Case: HTX đăng sản phẩm mới kèm ảnh, bảng giá bán sỉ WholesaleTier và chứng nhận OCOP (`POST /api/v1/htx/products`).
 * Sản phẩm mới mặc định `isActive = false`, `ocopStar = null` và chỉ lên sàn sau khi Admin duyệt chứng nhận OCOP.
 */
@Injectable()
export class CreateHtxProductUseCase {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
    private readonly productsCommandRepository: ProductsCommandRepository,
  ) { }

  async execute(
    userId: string,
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
    //Kiểm tra bảng giá đúng với quy định chưa
    const sortedTiers = validateAndSortWholesaleTiers(dto.tiers);
    //Kiểm tra ngày cấp và ngày hết hạn có đúng không
    const issueDate = dto.certificate.issueDate.slice(0, 10);
    const expiryDate = dto.certificate.expiryDate.slice(0, 10);
    if (expiryDate <= issueDate) {
      throw new BadRequestException({
        code: 'INVALID_CERTIFICATE_DATE_RANGE',
        message: 'Ngày hết hạn chứng nhận OCOP phải lớn hơn ngày cấp',
      });
    }

    const { product, images, tiers, certificate } =
      await this.productsCommandRepository.createProductWithRelations({
        coopId: cooperative.id,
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

