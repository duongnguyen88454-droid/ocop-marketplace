import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  AccountStatus,
  ApprovalStatus,
  SubOrderStatus,
} from '../../../common/enums/index.js';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import { ProductImage } from '../../products/entities/product-image.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import type { SearchSuggestProductItem } from '../interfaces/search-suggest.interface.js';

interface RawSuggestProductRow {
  id: string;
  name: string;
  coopId: string;
  cooperativeName: string;
  provinceCode: string;
  ocopStar: number | null;
  minUnitPrice: string | number;
}

// 1. TIỆN ÍCH ESCAPE KÝ TỰ ĐẶC BIỆT CHO SQL LIKE
// Biến %, _, \ thành \%, \_, \\ để khi người dùng gõ các ký tự này không bị Postgres hiểu nhầm là wildcard
export function escapeSqlLike(raw: string): string {
  return raw.replace(/[\\%_]/g, '\\$&');
}

/**
 * Repository truy vấn gợi ý tìm kiếm nhanh (Autocomplete) cho Storefront Buyer.
 * Áp dụng chuẩn hóa không dấu tiếng Việt (`public.immutable_unaccent`) và xếp hạng đúng 3 tầng ưu tiên:
 * 1. Tên sản phẩm bắt đầu bằng từ khóa (100 điểm)
 * 2. Tên sản phẩm chứa từ khóa (60 điểm)
 * 3. Tên Hợp tác xã chứa từ khóa (40 điểm)
 * Khi cùng điểm: xếp theo hạng sao OCOP (5★ → 3★), lượt bán, rồi mới nhất.
 */
@Injectable()
export class SearchQueryRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly imageRepo: Repository<ProductImage>,
  ) {}

  /**
   * 2. GỢI Ý SẢN PHẨM (TỐI ĐA 5 KẾT QUẢ)
   * Truy vấn sản phẩm đạt chuẩn công khai khớp từ khóa không dấu theo 3 tầng ưu tiên,
   * sau đó chỉ tải thêm 1 ảnh đại diện cho tối đa 5 sản phẩm trả về.
   */
  async suggestProducts(
    keyword: string,
    limit: number,
  ): Promise<SearchSuggestProductItem[]> {
    // Ngày hôm nay theo giờ Việt Nam (UTC+7) để đối chiếu hạn chứng nhận OCOP
    const todayVn = getTodayVnDateString();

    // Chuẩn bị 2 mẫu LIKE: prefixKw (bắt đầu bằng từ khóa) và containsKw (chứa từ khóa)
    const escaped = escapeSqlLike(keyword);
    const prefixKw = `${escaped}%`;
    const containsKw = `%${escaped}%`;

    // Subquery tính giá sỉ thấp nhất để hiển thị "Từ ...đ" trên dropdown gợi ý
    const minUnitPriceExpr =
      '(SELECT COALESCE(MIN(wt.unit_price), 0) FROM wholesale_tiers wt WHERE wt.product_id = product.id)';

    // Subquery tính tổng số lượng đã bán (từ các đơn hợp lệ) dùng làm tiêu chí phá hòa
    const soldCountExpr = `(SELECT COALESCE(SUM(soi.quantity), 0) FROM sub_order_items soi INNER JOIN sub_orders so ON so.id = soi.sub_order_id WHERE soi.product_id = product.id AND so.order_status IN ('${SubOrderStatus.CONFIRMED}', '${SubOrderStatus.SHIPPING}', '${SubOrderStatus.DELIVERED}'))`;

    // Biểu thức chấm điểm ưu tiên 3 tầng (không dấu, không phân biệt hoa/thường)
    const relevanceScoreExpr = `CASE
      WHEN public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:prefixKw) ESCAPE '\\' THEN 100
      WHEN public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\' THEN 60
      WHEN public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\' THEN 40
      ELSE 0
    END`;

    // Truy vấn lọc 3 điều kiện công khai (SP đang bán, HTX đã duyệt & hoạt động, chứng nhận OCOP còn hạn)
    // kết hợp điều kiện khớp tên SP hoặc tên HTX rồi sắp xếp theo điểm ưu tiên + tie-breaker
    const rows = await this.productRepo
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
      )
      .andWhere(
        `(
          public.immutable_unaccent(product.name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\'
          OR public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\'
        )`,
        { prefixKw, containsKw },
      )
      .select('product.id', 'id')
      .addSelect('product.name', 'name')
      .addSelect('product.coopId', 'coopId')
      .addSelect('coop.cooperativeName', 'cooperativeName')
      .addSelect('coop.provinceCode', 'provinceCode')
      .addSelect('product.ocopStar', 'ocopStar')
      .addSelect(minUnitPriceExpr, 'minUnitPrice')
      .orderBy(relevanceScoreExpr, 'DESC')
      .addOrderBy('product.ocopStar', 'DESC')
      .addOrderBy(soldCountExpr, 'DESC')
      .addOrderBy('product.createdAt', 'DESC')
      .limit(limit)
      .getRawMany<RawSuggestProductRow>();

    // Không có kết quả thì dừng sớm, đỡ tốn thêm 1 query lấy ảnh
    if (rows.length === 0) {
      return [];
    }

    // Chỉ tải ảnh đại diện cho tối đa 5 sản phẩm đã lọc được
    const thumbnailByProductId = await this.findThumbnails(
      rows.map((row) => row.id),
    );

    // Ép kiểu số (do PostgreSQL trả raw aggregate dạng string) và làm tròn giá về VNĐ
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      thumbnailUrl: thumbnailByProductId.get(row.id) ?? null,
      coopId: row.coopId,
      cooperativeName: row.cooperativeName,
      provinceCode: row.provinceCode,
      ocopStar: Number(row.ocopStar ?? 3),
      minUnitPrice: Math.round(Number(row.minUnitPrice ?? 0)),
    }));
  }

  /**
   * 3. [NOTE ĐỂ DÀNH - CHƯA KÍCH HOẠT] GỢI Ý HỢP TÁC XÃ (TỐI ĐA 3 KẾT QUẢ)
   * Giữ lại câu lệnh query để tham khảo/mở lại sau này nếu muốn hiện thêm nhóm gợi ý HTX trên dropdown.
   * Khi cần mở lại: inject thêm `Cooperative` repository và gọi song song cùng `suggestProducts`.
   *
   * async suggestCooperatives(keyword: string, limit = 3) {
   *   const todayVn = getTodayVnDateString();
   *   const escaped = escapeSqlLike(keyword);
   *   const prefixKw = `${escaped}%`;
   *   const containsKw = `%${escaped}%`;
   *
   *   const productCountExpr = `(
   *     SELECT COUNT(*)
   *     FROM products p
   *     WHERE p.coop_id = coop.id
   *       AND p.is_active = true
   *       AND EXISTS (
   *         SELECT 1
   *         FROM ocop_certificates cert
   *         WHERE cert.product_id = p.id
   *           AND cert.status = '${ApprovalStatus.APPROVED}'
   *           AND cert.expiry_date >= :todayVn
   *       )
   *   )`;
   *
   *   const coopScoreExpr = `CASE
   *     WHEN public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:prefixKw) ESCAPE '\\' THEN 100
   *     ELSE 60
   *   END`;
   *
   *   const rows = await this.cooperativeRepo
   *     .createQueryBuilder('coop')
   *     .innerJoin('coop.user', 'coopUser')
   *     .where('coop.approvalStatus = :coopApproved', {
   *       coopApproved: ApprovalStatus.APPROVED,
   *     })
   *     .andWhere('coopUser.accountStatus = :userActive', {
   *       userActive: AccountStatus.ACTIVE,
   *     })
   *     .andWhere(
   *       `public.immutable_unaccent(coop.cooperative_name) LIKE public.immutable_unaccent(:containsKw) ESCAPE '\\'`,
   *       { prefixKw, containsKw, todayVn },
   *     )
   *     .select('coop.id', 'id')
   *     .addSelect('coop.cooperativeName', 'cooperativeName')
   *     .addSelect('coop.provinceCode', 'provinceCode')
   *     .addSelect(productCountExpr, 'productCount')
   *     .orderBy(coopScoreExpr, 'DESC')
   *     .addOrderBy(productCountExpr, 'DESC')
   *     .limit(limit)
   *     .getRawMany();
   *
   *   return rows.map((row) => ({
   *     id: row.id,
   *     cooperativeName: row.cooperativeName,
   *     provinceCode: row.provinceCode,
   *     productCount: Number(row.productCount ?? 0),
   *   }));
   * }
   */

  /**
   * 4. LẤY ẢNH ĐẠI DIỆN (THUMBNAIL) THEO LÔ
   * Gom toàn bộ `productIds` vào 1 câu truy vấn `IN (...)` duy nhất (tránh lỗi N+1 query),
   * chọn ảnh có `sortOrder` nhỏ nhất cho mỗi sản phẩm.
   */
  private async findThumbnails(
    productIds: string[],
  ): Promise<Map<string, string>> {
    const images = await this.imageRepo.find({
      where: { productId: In(productIds) },
      order: { sortOrder: 'ASC' },
    });

    const thumbnailMap = new Map<string, string>();
    for (const img of images) {
      if (!thumbnailMap.has(img.productId)) {
        thumbnailMap.set(img.productId, img.imageUrl);
      }
    }
    return thumbnailMap;
  }
}
