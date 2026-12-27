import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { ProductBatch } from '../../batches/entities/product-batch.entity.js';
import { OcopCertificate } from '../../certificates/entities/ocop-certificate.entity.js';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { escapeSqlLike } from '../../search/repositories/search-query.repository.js';
import type { PublicProductSortBy } from '../dto/list-public-products.query.dto.js';
import { ProductImage } from '../entities/product-image.entity.js';
import {
  PROVINCE_CODES_BY_REGION_V2,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';
import { Product } from '../entities/product.entity.js';
import { WholesaleTier } from '../entities/wholesale-tier.entity.js';
import type {
  PublicProductCard,
  PublicProductDetail,
} from '../interfaces/public-product.interface.js';

export interface FindPublicProductsParams {
  keyword?: string;
  ocopStar?: number;
  provinceCode?: string;
  region?: VietnamRegion;
  coopId?: string;
  isPerishable?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy: PublicProductSortBy;
  page: number;
  limit: number;
}

interface RawPublicProductCardRow {
  id: string;
  name: string;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number | null;
  ratingAvg: number;
  isPerishable: boolean;
  weightKg: string | number;
  soldCount: string | number;
  minUnitPrice: string | number;
  moq: string | number;
  availableStock: string | number;
}

const VALID_SOLD_SUB_ORDER_STATUSES = [
  SubOrderStatus.CONFIRMED,
  SubOrderStatus.SHIPPING,
  SubOrderStatus.DELIVERED,
];

/**
 * Repository chuyên trách truy vấn ĐỌC công khai (Storefront Buyer) cho sản phẩm OCOP.
 * Tách riêng khỏi `ProductsQueryRepository` (của Seller/HTX) để giữ code gọn và dễ bảo trì.
 */
@Injectable()
export class PublicProductsQueryRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
    @InjectRepository(WholesaleTier)
    private readonly tierRepo: Repository<WholesaleTier>,
    @InjectRepository(OcopCertificate)
    private readonly certRepo: Repository<OcopCertificate>,
    @InjectRepository(ProductBatch)
    private readonly batchRepo: Repository<ProductBatch>,
    @InjectRepository(SubOrderItem)
    private readonly subOrderItemRepo: Repository<SubOrderItem>,
  ) {}

  /**
   * API #7: Duyệt danh sách sản phẩm công khai (có lọc, sắp xếp và phân trang).
   *
   * Luồng hoạt động:
   * 1. Áp dụng 3 điều kiện bắt buộc công khai:
   *    - `product.is_active = true`
   *    - HTX `APPROVED` và tài khoản HTX `ACTIVE`
   *    - Sản phẩm có chứng nhận OCOP `APPROVED` và `expiry_date >= hôm nay (UTC+7)`
   * 2. Tính động `minUnitPrice`, `moq`, `soldCount` (từ đơn CONFIRMED/SHIPPING/DELIVERED),
   *    và `availableStock` (từ các lô còn hạn và remaining_qty > 0).
   * 3. Lọc theo `minPrice`/`maxPrice`, sắp xếp và phân trang bằng `OFFSET`/`LIMIT`.
   * 4. Chỉ tải `thumbnailUrl` (ảnh `sortOrder` nhỏ nhất) cho các sản phẩm thuộc trang hiện tại.
   */
  async findPublicProducts(
    params: FindPublicProductsParams,
  ): Promise<{ items: PublicProductCard[]; total: number }> {
    // Bước 1: Lấy ngày hôm nay theo múi giờ Việt Nam (UTC+7) để đối chiếu hạn sử dụng OCOP và lô hàng
    const todayVn = getTodayVnDateString();

    // Các subquery tính động trực tiếp trên SQL để vừa hiển thị vừa hỗ trợ lọc/sắp xếp theo giá & lượt bán
    const minUnitPriceExpr =
      '(SELECT COALESCE(MIN(wt.unit_price), 0) FROM wholesale_tiers wt WHERE wt.product_id = product.id)';
    const moqExpr =
      '(SELECT COALESCE(MIN(wt.min_quantity), 1) FROM wholesale_tiers wt WHERE wt.product_id = product.id)';
    const soldCountExpr = `(SELECT COALESCE(SUM(soi.quantity), 0) FROM sub_order_items soi INNER JOIN sub_orders so ON so.id = soi.sub_order_id WHERE soi.product_id = product.id AND so.order_status IN ('${SubOrderStatus.CONFIRMED}', '${SubOrderStatus.SHIPPING}', '${SubOrderStatus.DELIVERED}'))`;
    const availableStockExpr =
      '(SELECT COALESCE(SUM(pb.remaining_qty), 0) FROM product_batches pb WHERE pb.product_id = product.id AND pb.expiry_date >= :todayVn AND pb.remaining_qty > 0)';

    // Bước 2: Xây dựng Query gốc với 3 điều kiện bắt buộc công khai lên sàn
    const baseQb = this.productRepo
      .createQueryBuilder('product')
      .innerJoin('product.cooperative', 'coop')
      .innerJoin('coop.user', 'coopUser')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('coop.approvalStatus = :coopApproved', {
        coopApproved: ApprovalStatus.APPROVED,
      })
      .andWhere('coopUser.accountStatus = :userActive', {
        userActive: AccountStatus.ACTIVE,
      })
      .andWhere(
        `EXISTS (
          SELECT 1
          FROM ocop_certificates cert
          WHERE cert.product_id = product.id
            AND cert.status = :certApproved
            AND cert.expiry_date >= :todayVn
        )`,
        {
          certApproved: ApprovalStatus.APPROVED,
          todayVn,
        },
      );

    // Bước 3: Áp dụng các bộ lọc tùy chọn từ query string (từ khóa không dấu theo 3 tầng, sao OCOP, tỉnh, vùng miền, HTX, hàng tươi/khô, khoảng giá)
    const trimmedKeyword = params.keyword?.trim();
    let relevanceScoreExpr: string | null = null;
    if (trimmedKeyword) {
      const escaped = escapeSqlLike(trimmedKeyword);
      const prefixKw = `${escaped}%`;
      const containsKw = `%${escaped}%`;

      relevanceScoreExpr = `CASE
        WHEN public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:prefixKw) ESCAPE '\\' THEN 100
        WHEN public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\' THEN 60
        WHEN public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\' THEN 40
        ELSE 0
      END`;

      baseQb.andWhere(
        `(
          public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\'
          OR public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\'
        )`,
        { prefixKw, containsKw },
      );
    }

    if (params.ocopStar !== undefined) {
      baseQb.andWhere('product.ocopStar = :ocopStar', {
        ocopStar: params.ocopStar,
      });
    }

    const trimmedProvince = params.provinceCode?.trim();
    if (trimmedProvince) {
      baseQb.andWhere('coop.provinceCode = :provinceCode', {
        provinceCode: trimmedProvince,
      });
    }

    if (params.region) {
      const regionCodes = PROVINCE_CODES_BY_REGION_V2[params.region];
      baseQb.andWhere('coop.provinceCode IN (:...regionCodes)', {
        regionCodes,
      });
    }

    if (params.coopId) {
      baseQb.andWhere('product.coopId = :coopId', { coopId: params.coopId });
    }

    if (params.isPerishable !== undefined) {
      baseQb.andWhere('product.isPerishable = :isPerishable', {
        isPerishable: params.isPerishable,
      });
    }

    if (params.minPrice !== undefined) {
      baseQb.andWhere(`${minUnitPriceExpr} >= :minPrice`, {
        minPrice: params.minPrice,
      });
    }

    if (params.maxPrice !== undefined) {
      baseQb.andWhere(`${minUnitPriceExpr} <= :maxPrice`, {
        maxPrice: params.maxPrice,
      });
    }

    // Bước 4: Đếm tổng số bản ghi khớp bộ lọc trước khi cắt trang (nếu = 0 thì trả rỗng luôn, đỡ tốn query sau)
    const total = await baseQb.clone().getCount();
    if (total === 0) {
      return { items: [], total: 0 };
    }

    // Bước 5: Chọn các cột cần thiết cho thẻ sản phẩm (không kéo description/ảnh Base64 toàn bộ DB)
    const dataQb = baseQb
      .clone()
      .select('product.id', 'id')
      .addSelect('product.name', 'name')
      .addSelect('product.coopId', 'coopId')
      .addSelect('coop.cooperativeName', 'cooperativeName')
      .addSelect('coop.provinceCode', 'provinceCode')
      .addSelect('product.ocopStar', 'ocopStar')
      .addSelect('product.ratingAvg', 'ratingAvg')
      .addSelect('product.isPerishable', 'isPerishable')
      .addSelect('product.weightKg', 'weightKg')
      .addSelect(soldCountExpr, 'soldCount')
      .addSelect(minUnitPriceExpr, 'minUnitPrice')
      .addSelect(moqExpr, 'moq')
      .addSelect(availableStockExpr, 'availableStock');

    switch (params.sortBy) {
      case 'relevance':
        if (relevanceScoreExpr) {
          dataQb
            .orderBy(relevanceScoreExpr, 'DESC')
            .addOrderBy('product.ocopStar', 'DESC')
            .addOrderBy(soldCountExpr, 'DESC')
            .addOrderBy('product.createdAt', 'DESC');
        } else {
          dataQb.orderBy('product.createdAt', 'DESC');
        }
        break;
      case 'best_selling':
        dataQb
          .orderBy(soldCountExpr, 'DESC')
          .addOrderBy('product.createdAt', 'DESC');
        break;
      case 'rating':
        dataQb
          .orderBy('product.ratingAvg', 'DESC')
          .addOrderBy(soldCountExpr, 'DESC')
          .addOrderBy('product.createdAt', 'DESC');
        break;
      case 'price_asc':
        dataQb
          .orderBy(minUnitPriceExpr, 'ASC')
          .addOrderBy('product.createdAt', 'DESC');
        break;
      case 'price_desc':
        dataQb
          .orderBy(minUnitPriceExpr, 'DESC')
          .addOrderBy('product.createdAt', 'DESC');
        break;
      case 'newest':
      default:
        dataQb.orderBy('product.createdAt', 'DESC');
        break;
    }

    // Bước 6: Thực thi phân trang rồi chỉ tải 1 ảnh đại diện (sortOrder nhỏ nhất) cho các sản phẩm thuộc trang hiện tại
    dataQb.offset((params.page - 1) * params.limit).limit(params.limit);

    const rows = await dataQb.getRawMany<RawPublicProductCardRow>();
    const productIds = rows.map((row) => row.id);
    const thumbnailByProductId = await this.findThumbnails(productIds);

    // Bước 7: Chuẩn hóa kiểu số (PostgreSQL trả SUM/MIN dạng string) và làm tròn tiền về VNĐ nguyên
    const items: PublicProductCard[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      thumbnailUrl: thumbnailByProductId.get(row.id) ?? null,
      coopId: row.coopId,
      cooperativeName: row.cooperativeName,
      provinceCode: row.provinceCode,
      ocopStar: Number(row.ocopStar ?? 3),
      ratingAvg: Number(row.ratingAvg ?? 0),
      soldCount: Math.round(Number(row.soldCount ?? 0)),
      isPerishable: Boolean(row.isPerishable),
      weightKg: Number(row.weightKg ?? 0),
      minUnitPrice: Math.round(Number(row.minUnitPrice ?? 0)),
      moq: Number(row.moq ?? 1),
      availableStock: Number(row.availableStock ?? 0),
    }));

    return { items, total };
  }

  /**
   * API #8: Lấy chi tiết sản phẩm công khai.
   * Trả `null` nếu sản phẩm chưa mở bán, HTX bị khóa hoặc chưa có chứng nhận OCOP còn hiệu lực.
   */
  async findPublicProductDetailById(
    productId: string,
  ): Promise<PublicProductDetail | null> {
    // Bước 1: Kiểm tra 2 điều kiện đầu tiên (sản phẩm đang mở bán + HTX đã duyệt & tài khoản hoạt động)
    const todayVn = getTodayVnDateString();

    const product = await this.productRepo
      .createQueryBuilder('product')
      .innerJoinAndSelect('product.cooperative', 'coop')
      .innerJoin('coop.user', 'coopUser')
      .where('product.id = :productId', { productId })
      .andWhere('product.isActive = :isActive', { isActive: true })
      .andWhere('coop.approvalStatus = :coopApproved', {
        coopApproved: ApprovalStatus.APPROVED,
      })
      .andWhere('coopUser.accountStatus = :userActive', {
        userActive: AccountStatus.ACTIVE,
      })
      .getOne();

    if (!product) {
      return null;
    }

    // Bước 2: Chạy song song 5 truy vấn độc lập: chứng nhận OCOP còn hạn, danh sách ảnh, bậc giá sỉ, tồn kho còn hạn, lượt đã bán
    const [validCert, images, tiers, stockRaw, soldRaw] = await Promise.all([
      this.certRepo
        .createQueryBuilder('cert')
        .where('cert.productId = :productId', { productId })
        .andWhere('cert.status = :certApproved', {
          certApproved: ApprovalStatus.APPROVED,
        })
        .andWhere('cert.expiryDate >= :todayVn', { todayVn })
        .orderBy('cert.createdAt', 'DESC')
        .getOne(),
      this.imageRepo.find({
        where: { productId },
        order: { sortOrder: 'ASC' },
      }),
      this.tierRepo.find({
        where: { productId },
        order: { minQuantity: 'ASC' },
      }),
      this.batchRepo
        .createQueryBuilder('pb')
        .select('COALESCE(SUM(pb.remainingQty), 0)', 'availableStock')
        .where('pb.productId = :productId', { productId })
        .andWhere('pb.expiryDate >= :todayVn', { todayVn })
        .andWhere('pb.remainingQty > 0')
        .getRawOne<{ availableStock: string | number }>(),
      this.subOrderItemRepo
        .createQueryBuilder('soi')
        .innerJoin('soi.subOrder', 'so')
        .select('COALESCE(SUM(soi.quantity), 0)', 'soldCount')
        .where('soi.productId = :productId', { productId })
        .andWhere('so.orderStatus IN (:...statuses)', {
          statuses: VALID_SOLD_SUB_ORDER_STATUSES,
        })
        .getRawOne<{ soldCount: string | number }>(),
    ]);

    // Bước 3: Nếu không có chứng nhận OCOP APPROVED còn hiệu lực -> coi như sản phẩm không khả dụng (404)
    if (!validCert) {
      return null;
    }

    // Bước 4: Ghép đầy đủ dữ liệu chi tiết khớp schema PublicProductDetail
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      images: images.map((img) => ({
        id: img.id,
        imageUrl: img.imageUrl,
        sortOrder: img.sortOrder,
      })),
      weightKg: product.weightKg,
      isPerishable: product.isPerishable,
      ocopStar: product.ocopStar ?? validCert.starRating,
      ratingAvg: Number(product.ratingAvg ?? 0),
      soldCount: Math.round(Number(soldRaw?.soldCount ?? 0)),
      tiers: tiers.map((tier) => ({
        minQuantity: tier.minQuantity,
        unitPrice: Math.round(Number(tier.unitPrice)),
      })),
      availableStock: Number(stockRaw?.availableStock ?? 0),
      cooperative: {
        id: product.cooperative.id,
        cooperativeName: product.cooperative.cooperativeName,
        provinceCode: product.cooperative.provinceCode,
        address: product.cooperative.address,
      },
      certificate: {
        starRating: String(validCert.starRating) as '3' | '4' | '5',
        decisionNumber: validCert.decisionNumber,
        issueDate: validCert.issueDate,
        expiryDate: validCert.expiryDate,
      },
    };
  }

  private async findThumbnails(
    productIds: string[],
  ): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    if (productIds.length === 0) {
      return map;
    }

    const images = await this.imageRepo.find({
      where: { productId: In(productIds) },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    for (const img of images) {
      if (!map.has(img.productId)) {
        map.set(img.productId, img.imageUrl);
      }
    }

    return map;
  }
}
