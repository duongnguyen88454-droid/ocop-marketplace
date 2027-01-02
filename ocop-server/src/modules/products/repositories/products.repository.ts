import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { ProductImage } from '../entities/product-image.entity.js';
import { Product } from '../entities/product.entity.js';
import { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type {
  ProductCertificateStatus,
  WholesaleTierItem,
} from '../interfaces/htx-product.interface.js';

export interface FindHtxProductsParams {
  coopId: string;
  keyword?: string;
  isActive?: boolean;
  certificateStatus?: ProductCertificateStatus;
  page: number;
  limit: number;
}

export interface HtxProductsQueryResult {
  products: Product[];
  total: number;
  tiersByProductId: Map<string, WholesaleTier[]>;
  latestCertByProductId: Map<string, OcopCertificate>;
}

export interface CreateProductWithRelationsInput {
  coopId: string;
  name: string;
  description: string;
  images: string[];
  isPerishable: boolean;
  weightKg: number;
  tiers: WholesaleTierItem[];
  certificate: {
    starRating: number;
    decisionNumber: string;
    issueDate: string;
    expiryDate: string;
    certFileUrl: string;
  };
}

export interface CreatedProductBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
  certificate: OcopCertificate;
}

export interface ProductDetailBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
  latestCertificate: OcopCertificate | null;
}

export interface UpdateProductWithImagesInput {
  name?: string;
  description?: string;
  images?: string[];
  isPerishable?: boolean;
  weightKg?: number;
  isActive?: boolean;
  tiers?: WholesaleTierItem[];
}

export interface UpdatedProductBundle {
  product: Product;
  images: ProductImage[];
  tiers: WholesaleTier[];
}

export type ResubmitProductWithRelationsInput = Omit<
  CreateProductWithRelationsInput,
  'coopId'
>;

// Kiểm tra lỗi PostgreSQL vi phạm ràng buộc UNIQUE (23505) khi nộp trùng chứng nhận PENDING
function isPgUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const pgError = error as { code?: unknown; driverError?: { code?: unknown } };
  return pgError.code === '23505' || pgError.driverError?.code === '23505';
}

/**
 * Repository chuyên trách truy vấn dữ liệu sản phẩm cho kênh HTX.
 */
@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(WholesaleTier)
    private readonly tierRepo: Repository<WholesaleTier>,
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
    private readonly dataSource: DataSource,
  ) { }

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
    //Dùng để nối thêm các điều kiện lọc
    if (params.keyword) {
      qb.andWhere('product.name ILIKE :kw', { kw: `%${params.keyword}%` });
    }

    if (params.isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', {
        isActive: params.isActive,
      });
    }

    //Dùng để lấy đúng 1 bảng chứng nhận sản phẩm gần nhất
    //Nếu trạng thái của sản phẩm là approved nhưng bị hết hạn sẻ trả về EXPIRED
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

    const [products, total] = await qb.getManyAndCount(); // dùng để thực thi câu lệnh sql
    const tiersByProductId = new Map<string, WholesaleTier[]>();
    const latestCertByProductId = new Map<string, OcopCertificate>();

    if (products.length === 0) {
      return { products, total, tiersByProductId, latestCertByProductId };
    }

    const productIds = products.map((item) => item.id);

    const [tiers, certificates] = await Promise.all([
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

    return { products, total, tiersByProductId, latestCertByProductId };
  }

  /**
   * Tạo sản phẩm mới kèm ảnh sản phẩm (`product_images`), bảng giá sỉ (`wholesale_tiers`)
   * và chứng nhận OCOP đầu tiên (`ocop_certificates` với `status = PENDING`) trong 1 Transaction ACID.
   */
  createProductWithRelations(
    input: CreateProductWithRelationsInput,
  ): Promise<CreatedProductBundle> {
    return this.dataSource.transaction(async (manager) => {
      //Tạo mới 1 sản phẩm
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
      //Tạo mới một bảng chứa danh sách của sản phẩm
      const imageEntities = input.images.map((imageUrl, index) =>
        manager.create(ProductImage, {
          productId: savedProduct.id,
          imageUrl: imageUrl.trim(),
          sortOrder: index,
        }),
      );
      const savedImages = await manager.save(ProductImage, imageEntities);
      //Tạo mới tier của sản phẩm
      const tierEntities = input.tiers.map((tier) =>
        manager.create(WholesaleTier, {
          productId: savedProduct.id,
          minQuantity: tier.minQuantity,
          unitPrice: tier.unitPrice,
        }),
      );
      const savedTiers = await manager.save(WholesaleTier, tierEntities);
      //Lưu giấy chứng nhận sản phẩm đạt chuẩn ocop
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
   * Lấy chi tiết 1 sản phẩm kèm danh sách ảnh Base64 (`sortOrder ASC`), bảng giá sỉ (`minQuantity ASC`)
   * và chứng nhận OCOP mới nhất (bỏ qua `certFileUrl` theo đặc tả OpenAPI).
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

    return {
      product,
      images,
      tiers,
      latestCertificate,
    };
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

  /**
   * Cập nhật thông tin sản phẩm (và thay thế toàn bộ `product_images` nếu truyền `images`) trong 1 Transaction ACID.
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

      let images: ProductImage[];
      if (input.images !== undefined) {
        await manager.delete(ProductImage, { productId });
        const newImages = input.images.map((imageUrl, index) =>
          manager.create(ProductImage, {
            productId,
            imageUrl: imageUrl.trim(),
            sortOrder: index,
          }),
        );
        images = await manager.save(ProductImage, newImages);
      } else {
        images = await manager.find(ProductImage, {
          where: { productId },
          order: { sortOrder: 'ASC' },
        });
      }
      //Lưu bật giá về database
      let tiers: WholesaleTier[];
      if (input.tiers !== undefined) {
        await manager.delete(WholesaleTier, { productId }); // xóa toàn bộ bật giá cũ của sản phẩm
        const newTiers = input.tiers.map((tier) =>
          manager.create(WholesaleTier, {
            productId,
            minQuantity: tier.minQuantity,
            unitPrice: tier.unitPrice,
          }),
        );
        tiers = await manager.save(WholesaleTier, newTiers);
      } else {
        tiers = await manager.find(WholesaleTier, {
          where: { productId },
          order: { minQuantity: 'ASC' },
        });
      }

      return { product: savedProduct, images, tiers };
    });
  }

  /**
   * Nộp lại toàn bộ sản phẩm (thông tin, ảnh, bảng giá sỉ và chứng nhận OCOP mới ở trạng thái PENDING)
   * trong 1 Transaction ACID + khóa `pessimistic_write` trên dòng sản phẩm.
   * Chỉ cho phép khi chứng nhận mới nhất đang REJECTED hoặc EXPIRED (hoặc chưa có chứng nhận).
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
          message: 'Sản phẩm đang có chứng nhận OCOP chờ duyệt, không thể nộp lại',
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

      await manager.delete(ProductImage, { productId });
      const newImages = input.images.map((imageUrl, index) =>
        manager.create(ProductImage, {
          productId,
          imageUrl: imageUrl.trim(),
          sortOrder: index,
        }),
      );
      const savedImages = await manager.save(ProductImage, newImages);

      await manager.delete(WholesaleTier, { productId });
      const newTiers = input.tiers.map((tier) =>
        manager.create(WholesaleTier, {
          productId,
          minQuantity: tier.minQuantity,
          unitPrice: tier.unitPrice,
        }),
      );
      const savedTiers = await manager.save(WholesaleTier, newTiers);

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

