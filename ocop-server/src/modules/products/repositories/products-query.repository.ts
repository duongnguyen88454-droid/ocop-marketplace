import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../entities/product-image.entity.js';
import { Product } from '../entities/product.entity.js';
import { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type {
  FindHtxProductsParams,
  HtxProductsQueryResult,
  ProductDetailBundle,
} from '../interfaces/products-repository.interface.js';

/**
 * Repository chuyên trách các truy vấn ĐỌC (Query) cho sản phẩm của HTX.
 */
@Injectable()
export class ProductsQueryRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(WholesaleTier)
    private readonly tierRepo: Repository<WholesaleTier>,
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
  ) {}

  /**
   * Lấy danh sách sản phẩm nhẹ của 1 HTX (không load ảnh Base64 `product_images`).
   * Tách truy vấn `tiers` và `latestCertificate` bằng `IN (...)` sau khi phân trang
   * để đảm bảo `total` và `skip/take` luôn chính xác tuyệt đối.
   */
  async findHtxProducts(
    params: FindHtxProductsParams,
  ): Promise<HtxProductsQueryResult> {
    const qb = this.productRepo
      .createQueryBuilder('product')
      .select([
        'product.id',
        'product.name',
        'product.ocopStar',
        'product.ratingAvg',
        'product.soldCount',
        'product.isActive',
        'product.createdAt',
      ])
      .where('product.coopId = :coopId', { coopId: params.coopId });

    if (params.keyword) {
      qb.andWhere('product.name ILIKE :kw', { kw: `%${params.keyword}%` });
    }

    if (params.isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', {
        isActive: params.isActive,
      });
    }

    if (params.certificateStatus) {
      qb.andWhere(
        `(
          SELECT CASE
            WHEN c.status = 'APPROVED' AND c.expiry_date < CURRENT_DATE THEN 'EXPIRED'
            ELSE c.status::text
          END
          FROM ocop_certificates c
          WHERE c.product_id = product.id
          ORDER BY c.created_at DESC
          LIMIT 1
        ) = :certificateStatus`,
        { certificateStatus: params.certificateStatus },
      );
    }

    qb.orderBy('product.createdAt', 'DESC')
      .skip((params.page - 1) * params.limit)
      .take(params.limit);

    const [products, total] = await qb.getManyAndCount();
    const tiersByProductId = new Map<string, WholesaleTier[]>();
    const latestCertByProductId = new Map<string, OcopCertificate>();
    const thumbnailByProductId = new Map<string, string>();

    if (products.length === 0) {
      return {
        products,
        total,
        tiersByProductId,
        latestCertByProductId,
        thumbnailByProductId,
      };
    }

    const productIds = products.map((item) => item.id);

    const [tiers, certificates, images] = await Promise.all([
      this.tierRepo.find({
        where: { productId: In(productIds) },
        order: { minQuantity: 'ASC' },
      }),
      this.certRepo.find({
        where: { productId: In(productIds) },
        select: {
          id: true,
          productId: true,
          status: true,
          expiryDate: true,
          createdAt: true,
        },
        order: { createdAt: 'DESC' },
      }),
      this.imageRepo.find({
        where: { productId: In(productIds) },
        select: {
          productId: true,
          imageUrl: true,
          sortOrder: true,
        },
        order: { sortOrder: 'ASC' },
      }),
    ]);

    for (const tier of tiers) {
      const list = tiersByProductId.get(tier.productId) ?? [];
      list.push(tier);
      tiersByProductId.set(tier.productId, list);
    }

    for (const cert of certificates) {
      if (!latestCertByProductId.has(cert.productId)) {
        latestCertByProductId.set(cert.productId, cert);
      }
    }

    for (const image of images) {
      if (!thumbnailByProductId.has(image.productId) && image.imageUrl) {
        thumbnailByProductId.set(image.productId, image.imageUrl);
      }
    }

    return {
      products,
      total,
      tiersByProductId,
      latestCertByProductId,
      thumbnailByProductId,
    };
  }

  /**
   * Lấy chi tiết 1 sản phẩm kèm ảnh Base64 (`sortOrder ASC`), bảng giá sỉ (`minQuantity ASC`)
   * và chứng nhận OCOP mới nhất (kèm `certFileUrl`).
   */
  async findProductDetailById(
    productId: string,
  ): Promise<ProductDetailBundle | null> {
    const product = await this.productRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      return null;
    }

    const [images, tiers, latestCertificate] = await Promise.all([
      this.imageRepo.find({
        where: { productId },
        order: { sortOrder: 'ASC' },
      }),
      this.tierRepo.find({
        where: { productId },
        order: { minQuantity: 'ASC' },
      }),
      this.certRepo.findOne({
        where: { productId },
        select: {
          id: true,
          starRating: true,
          decisionNumber: true,
          issueDate: true,
          expiryDate: true,
          certFileUrl: true,
          status: true,
          rejectReason: true,
          createdAt: true,
        },
        order: { createdAt: 'DESC' },
      }),
    ]);

    return { product, images, tiers, latestCertificate };
  }

  // Tìm sản phẩm cơ bản theo ID để kiểm tra tồn tại và quyền sở hữu
  findById(productId: string): Promise<Product | null> {
    return this.productRepo.findOne({ where: { id: productId } });
  }

  // Kiểm tra sản phẩm có chứng nhận OCOP đã APPROVED và còn hiệu lực (expiry_date >= hôm nay) hay không
  async hasValidApprovedCertificate(productId: string): Promise<boolean> {
    const today = new Date().toISOString().slice(0, 10);
    const validCert = await this.certRepo
      .createQueryBuilder('cert')
      .select('cert.id')
      .where('cert.productId = :productId', { productId })
      .andWhere('cert.status = :status', { status: ApprovalStatus.APPROVED })
      .andWhere('cert.expiryDate >= :today', { today })
      .getOne();

    return validCert !== null;
  }
}

