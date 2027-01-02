import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { DataSource } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../entities/product-image.entity.js';
import { Product } from '../entities/product.entity.js';
import { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type { WholesaleTierItem } from '../interfaces/htx-product.interface.js';
import type {
  CreatedProductBundle,
  CreateProductWithRelationsInput,
  ResubmitProductWithRelationsInput,
  UpdatedProductBundle,
  UpdateProductWithImagesInput,
} from '../interfaces/products-repository.interface.js';

// Kiểm tra lỗi PostgreSQL vi phạm ràng buộc UNIQUE (23505) khi nộp trùng chứng nhận PENDING
function isPgUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const pgError = error as { code?: unknown; driverError?: { code?: unknown } };
  return pgError.code === '23505' || pgError.driverError?.code === '23505';
}

/**
 * Repository chuyên trách các thao tác GHI & Transaction (Command) cho sản phẩm của HTX.
 */
@Injectable()
export class ProductsCommandRepository {
  constructor(private readonly dataSource: DataSource) {}

  // Helper thay thế toàn bộ danh sách ảnh của 1 sản phẩm trong Transaction
  private async replaceImages(
    manager: EntityManager,
    productId: string,
    imageUrls: string[],
  ): Promise<ProductImage[]> {
    await manager.delete(ProductImage, { productId });
    const entities = imageUrls.map((imageUrl, index) =>
      manager.create(ProductImage, {
        productId,
        imageUrl: imageUrl.trim(),
        sortOrder: index,
      }),
    );
    return manager.save(ProductImage, entities);
  }

  // Helper thay thế toàn bộ bảng giá bán sỉ bậc thang của 1 sản phẩm trong Transaction
  private async replaceTiers(
    manager: EntityManager,
    productId: string,
    tiers: WholesaleTierItem[],
  ): Promise<WholesaleTier[]> {
    await manager.delete(WholesaleTier, { productId });
    const entities = tiers.map((tier) =>
      manager.create(WholesaleTier, {
        productId,
        minQuantity: tier.minQuantity,
        unitPrice: tier.unitPrice,
      }),
    );
    return manager.save(WholesaleTier, entities);
  }

  /**
   * Tạo sản phẩm mới kèm ảnh, bảng giá sỉ và chứng nhận OCOP đầu tiên (`PENDING`) trong 1 Transaction ACID.
   */
  createProductWithRelations(
    input: CreateProductWithRelationsInput,
  ): Promise<CreatedProductBundle> {
    return this.dataSource.transaction(async (manager) => {
      const product = manager.create(Product, {
        coopId: input.coopId,
        name: input.name.trim(),
        description: input.description.trim(),
        isPerishable: input.isPerishable,
        weightKg: input.weightKg,
        ocopStar: null,
        ratingAvg: 0,
        soldCount: 0,
        isActive: false,
      });
      const savedProduct = await manager.save(Product, product);

      const savedImages = await this.replaceImages(
        manager,
        savedProduct.id,
        input.images,
      );
      const savedTiers = await this.replaceTiers(
        manager,
        savedProduct.id,
        input.tiers,
      );

      const certEntity = manager.create(OcopCertificate, {
        productId: savedProduct.id,
        starRating: input.certificate.starRating,
        decisionNumber: input.certificate.decisionNumber.trim(),
        issueDate: input.certificate.issueDate.slice(0, 10),
        expiryDate: input.certificate.expiryDate.slice(0, 10),
        certFileUrl: input.certificate.certFileUrl.trim(),
        status: ApprovalStatus.PENDING,
      });
      const savedCertificate = await manager.save(OcopCertificate, certEntity);

      return {
        product: savedProduct,
        images: savedImages,
        tiers: savedTiers,
        certificate: savedCertificate,
      };
    });
  }

  /**
   * Cập nhật thông tin sản phẩm (và thay thế ảnh/bảng giá sỉ nếu truyền vào) trong 1 Transaction ACID.
   */
  updateProductWithImages(
    productId: string,
    input: UpdateProductWithImagesInput,
  ): Promise<UpdatedProductBundle> {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneByOrFail(Product, { id: productId });

      if (input.name !== undefined) {
        product.name = input.name.trim();
      }
      if (input.description !== undefined) {
        product.description = input.description.trim();
      }
      if (input.isPerishable !== undefined) {
        product.isPerishable = input.isPerishable;
      }
      if (input.weightKg !== undefined) {
        product.weightKg = input.weightKg;
      }
      if (input.isActive !== undefined) {
        product.isActive = input.isActive;
      }

      const savedProduct = await manager.save(Product, product);

      const images =
        input.images !== undefined
          ? await this.replaceImages(manager, productId, input.images)
          : await manager.find(ProductImage, {
              where: { productId },
              order: { sortOrder: 'ASC' },
            });

      const tiers =
        input.tiers !== undefined
          ? await this.replaceTiers(manager, productId, input.tiers)
          : await manager.find(WholesaleTier, {
              where: { productId },
              order: { minQuantity: 'ASC' },
            });

      return { product: savedProduct, images, tiers };
    });
  }

  /**
   * Nộp lại trọn gói sản phẩm (thông tin, ảnh, bảng giá sỉ và chứng nhận OCOP mới ở trạng thái PENDING)
   * trong 1 Transaction ACID + khóa `pessimistic_write` trên dòng sản phẩm.
   */
  resubmitProductWithRelations(
    productId: string,
    input: ResubmitProductWithRelationsInput,
  ): Promise<CreatedProductBundle> {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager
        .getRepository(Product)
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .where('product.id = :productId', { productId })
        .getOne();

      if (!product) {
        throw new NotFoundException({
          code: 'PRODUCT_NOT_FOUND',
          message: 'Không tìm thấy sản phẩm',
        });
      }

      const latestCert = await manager.findOne(OcopCertificate, {
        where: { productId },
        order: { createdAt: 'DESC' },
      });

      const today = new Date().toISOString().slice(0, 10);
      if (latestCert?.status === ApprovalStatus.PENDING) {
        throw new ConflictException({
          code: 'CERTIFICATE_PENDING_EXISTS',
          message:
            'Sản phẩm đang có chứng nhận OCOP chờ duyệt, không thể nộp lại',
        });
      }
      if (
        latestCert?.status === ApprovalStatus.APPROVED &&
        latestCert.expiryDate >= today
      ) {
        throw new ConflictException({
          code: 'PRODUCT_ALREADY_APPROVED',
          message:
            'Sản phẩm đã được duyệt và chứng nhận OCOP còn hiệu lực, vui lòng dùng chức năng chỉnh sửa thông thường',
        });
      }

      product.name = input.name.trim();
      product.description = input.description.trim();
      product.isPerishable = input.isPerishable;
      product.weightKg = input.weightKg;
      product.isActive = false;
      product.ocopStar = null;

      const savedProduct = await manager.save(Product, product);
      const savedImages = await this.replaceImages(
        manager,
        productId,
        input.images,
      );
      const savedTiers = await this.replaceTiers(
        manager,
        productId,
        input.tiers,
      );

      const newCert = manager.create(OcopCertificate, {
        productId,
        starRating: input.certificate.starRating,
        decisionNumber: input.certificate.decisionNumber.trim(),
        issueDate: input.certificate.issueDate.slice(0, 10),
        expiryDate: input.certificate.expiryDate.slice(0, 10),
        certFileUrl: input.certificate.certFileUrl.trim(),
        status: ApprovalStatus.PENDING,
      });

      let savedCertificate: OcopCertificate;
      try {
        savedCertificate = await manager.save(OcopCertificate, newCert);
      } catch (error: unknown) {
        if (isPgUniqueViolation(error)) {
          throw new ConflictException({
            code: 'CERTIFICATE_PENDING_EXISTS',
            message: 'Sản phẩm đang có chứng nhận OCOP chờ duyệt',
          });
        }
        throw error;
      }

      return {
        product: savedProduct,
        images: savedImages,
        tiers: savedTiers,
        certificate: savedCertificate,
      };
    });
  }
}

