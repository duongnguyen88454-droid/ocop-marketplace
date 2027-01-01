import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import type { ListAdminCollectionsQueryDto } from '../dto/list-admin-collections.query.dto.js';
import { CollectionProduct } from '../entities/collection-product.entity.js';
import { Collection } from '../entities/collection.entity.js';
import type {
  AdminCollectionItem,
  CollectionSubmissionItem,
  CollectionSubmissionStatus,
  HtxCollectionItem,
  ProductCampaignLockInfo,
  PublicCollectionDetail,
  PublicCollectionProductItem,
  PublicCollectionSummary,
} from '../interfaces/collection.interface.js';
import type {
  ActiveLockRawRow,
  CountRawRow,
  PublicCollectionProductRawRow,
  SubmissionRawRow,
} from '../interfaces/collections-repository.interface.js';
import {
  toAdminCollectionItem,
  toCollectionSubmissionItem,
  toIsoDateString,
  toPublicCollectionSummary,
} from '../mappers/collection.mapper.js';

/**
 * Repository chuyên trách các truy vấn ĐỌC (Query) cho phân hệ Chiến dịch / Bộ sưu tập (`collections`, `collection_products`).
 * Cung cấp dữ liệu công khai (chỉ chiến dịch LIVE), dữ liệu quản trị, dữ liệu HTX và kiểm tra khóa sản phẩm (`PENDING`/`APPROVED`).
 */
@Injectable()
export class CollectionsQueryRepository {
  constructor(
    @InjectRepository(Collection)
    private readonly collectionRepo: Repository<Collection>,
    @InjectRepository(CollectionProduct)
    private readonly collectionProductRepo: Repository<CollectionProduct>,
  ) {}

  // Tìm chiến dịch theo khóa chính UUID
  findById(id: string): Promise<Collection | null> {
    return this.collectionRepo.findOne({ where: { id } });
  }

  // Tìm chiến dịch theo đường dẫn SEO (slug)
  findBySlug(slug: string): Promise<Collection | null> {
    return this.collectionRepo.findOne({ where: { slug } });
  }

  // Kiểm tra slug đã tồn tại ở chiến dịch khác chưa (hỗ trợ loại trừ excludeId khi cập nhật)
  async existsBySlug(slug: string, excludeId?: string): Promise<boolean> {
    const qb = this.collectionRepo
      .createQueryBuilder('c')
      .where('c.slug = :slug', { slug });
    if (excludeId) {
      qb.andWhere('c.id != :excludeId', { excludeId });
    }
    return (await qb.getCount()) > 0;
  }

  /**
   * Kiểm tra xem sản phẩm có đang bị KHÓA chỉnh sửa do tham gia chiến dịch không.
   * Quy tắc khóa: `status IN ('PENDING', 'APPROVED')` AND `is_active = true` AND `end_date > NOW()`.
   * Nếu sản phẩm có nhiều khóa đồng thời, ưu tiên trả về chiến dịch có `end_date` muộn nhất (`unlockAt`).
   */
  async findActiveLockForProduct(
    productId: string,
  ): Promise<ProductCampaignLockInfo | null> {
    const rows = (await this.collectionRepo.manager.query(
      `
      SELECT
        c.id AS collection_id,
        c.title AS collection_title,
        cp.status,
        c.end_date
      FROM collection_products cp
      INNER JOIN collections c ON c.id = cp.collection_id
      WHERE cp.product_id = $1
        AND cp.status IN ('PENDING', 'APPROVED')
        AND c.is_active = true
        AND c.end_date > NOW()
      ORDER BY c.end_date DESC
      LIMIT 1
      `,
      [productId],
    )) as ActiveLockRawRow[];

    const row = rows[0];
    if (!row) return null;

    return {
      collectionId: row.collection_id,
      collectionTitle: row.collection_title,
      status: row.status,
      unlockAt: toIsoDateString(row.end_date),
    };
  }

  // Đếm gom số lượng sản phẩm PENDING và APPROVED cho một danh sách chiến dịch (tránh N+1 query)
  private async getCountsByCollectionIds(
    collectionIds: string[],
  ): Promise<Map<string, { pendingCount: number; approvedCount: number }>> {
    const map = new Map<string, { pendingCount: number; approvedCount: number }>();
    if (collectionIds.length === 0) return map;

    const rows = (await this.collectionProductRepo.manager.query(
      `
      SELECT
        cp.collection_id,
        COUNT(*) FILTER (WHERE cp.status = 'PENDING') AS pending_count,
        COUNT(*) FILTER (WHERE cp.status = 'APPROVED') AS approved_count
      FROM collection_products cp
      WHERE cp.collection_id = ANY($1::uuid[])
      GROUP BY cp.collection_id
      `,
      [collectionIds],
    )) as CountRawRow[];

    for (const row of rows) {
      map.set(row.collection_id, {
        pendingCount: Number(row.pending_count ?? 0),
        approvedCount: Number(row.approved_count ?? 0),
      });
    }
    return map;
  }

  // Lấy danh sách chiến dịch đang LIVE trên sàn công khai (chỉ giữ chiến dịch có ít nhất 1 sản phẩm APPROVED đang còn hàng)
  async listPublicLive(): Promise<PublicCollectionSummary[]> {
    // Bước 1: Lọc chiến dịch đang bật & trong khung giờ LIVE kèm số sản phẩm APPROVED còn tồn kho khả dụng (1 lượt SQL)
    const now = new Date();
    const collections = await this.collectionRepo
      .createQueryBuilder('c')
      .where('c.isActive = true')
      .andWhere('c.startDate <= :now', { now })
      .andWhere('c.endDate > :now', { now })
      .orderBy('c.priority', 'ASC')
      .addOrderBy('c.startDate', 'DESC')
      .getMany();

    if (collections.length === 0) return [];

    // Bước 2: Đếm số sản phẩm APPROVED đang mở bán và còn lô hàng chưa hết hạn cho từng chiến dịch
    const ids = collections.map((c) => c.id);
    const availableCountRows = (await this.collectionRepo.manager.query(
      `
      SELECT
        cp.collection_id,
        COUNT(*)::int AS available_count
      FROM collection_products cp
      INNER JOIN products p ON p.id = cp.product_id
      INNER JOIN cooperatives coop ON coop.id = p.coop_id
      WHERE cp.collection_id = ANY($1::uuid[])
        AND cp.status = 'APPROVED'
        AND p.is_active = true
        AND coop.approval_status = $2
        AND EXISTS (
          SELECT 1
          FROM product_batches pb
          WHERE pb.product_id = p.id
            AND pb.remaining_qty > 0
            AND pb.expiry_date >= CURRENT_DATE
        )
      GROUP BY cp.collection_id
      `,
      [ids, ApprovalStatus.APPROVED],
    )) as Array<{ collection_id: string; available_count: number }>;

    const countMap = new Map<string, number>();
    for (const row of availableCountRows) {
      countMap.set(row.collection_id, Number(row.available_count ?? 0));
    }

    return collections
      .map((c) => ({
        collection: c,
        availableCount: countMap.get(c.id) ?? 0,
      }))
      .filter((item) => item.availableCount > 0)
      .map((item) =>
        toPublicCollectionSummary(item.collection, item.availableCount),
      );
  }

  // Lấy chi tiết 1 chiến dịch đang LIVE theo slug kèm sản phẩm APPROVED còn hàng (hết hàng tự ẩn, bổ sung lô tự hiện lại theo đúng sort_order)
  async findPublicDetailBySlug(
    slug: string,
  ): Promise<PublicCollectionDetail | null> {
    // Bước 1: Tìm chiến dịch theo slug với điều kiện đang kích hoạt và trong khung giờ LIVE
    const now = new Date();
    const collection = await this.collectionRepo
      .createQueryBuilder('c')
      .where('c.slug = :slug', { slug })
      .andWhere('c.isActive = true')
      .andWhere('c.startDate <= :now', { now })
      .andWhere('c.endDate > :now', { now })
      .getOne();

    if (!collection) return null;

    // Bước 2: Truy vấn các sản phẩm APPROVED còn tồn kho khả dụng (tự ẩn sản phẩm hết hàng, sắp đúng thứ tự `sort_order` Admin cấu hình)
    const rows = (await this.collectionRepo.manager.query(
      `
      SELECT
        p.id,
        p.name,
        (
          SELECT pi.image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.sort_order ASC
          LIMIT 1
        ) AS thumbnail_url,
        p.coop_id,
        c.cooperative_name,
        c.province_code,
        p.ocop_star,
        p.rating_avg,
        p.sold_count,
        p.is_perishable,
        p.weight_kg,
        (SELECT MIN(wt.unit_price) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS min_unit_price,
        (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq,
        COALESCE(
          (
            SELECT SUM(pb.remaining_qty)
            FROM product_batches pb
            WHERE pb.product_id = p.id
              AND pb.remaining_qty > 0
              AND pb.expiry_date >= CURRENT_DATE
          ),
          0
        ) AS available_stock,
        cp.sort_order
      FROM collection_products cp
      INNER JOIN products p ON p.id = cp.product_id
      INNER JOIN cooperatives c ON c.id = p.coop_id
      WHERE cp.collection_id = $1
        AND cp.status = 'APPROVED'
        AND p.is_active = true
        AND c.approval_status = $2
        AND EXISTS (
          SELECT 1
          FROM product_batches pb
          WHERE pb.product_id = p.id
            AND pb.remaining_qty > 0
            AND pb.expiry_date >= CURRENT_DATE
        )
      ORDER BY cp.sort_order ASC, cp.submitted_at ASC
      `,
      [collection.id, ApprovalStatus.APPROVED],
    )) as PublicCollectionProductRawRow[];

    // Bước 3: Map sang PublicCollectionProductItem giữ nguyên đúng thứ tự `sort_order` Admin sắp xếp
    const mapped: PublicCollectionProductItem[] = rows.map((row) => ({
      productId: row.id,
      id: row.id,
      name: row.name,
      thumbnailUrl: row.thumbnail_url,
      coopId: row.coop_id,
      cooperativeName: row.cooperative_name,
      provinceCode: row.province_code,
      ocopStar: row.ocop_star ?? 3,
      ratingAvg: Number(row.rating_avg ?? 0),
      soldCount: Number(row.sold_count ?? 0),
      isPerishable: row.is_perishable,
      weightKg: Number(row.weight_kg ?? 0),
      minUnitPrice: Number(row.min_unit_price ?? 0),
      moq: Number(row.moq ?? 1),
      availableStock: Number(row.available_stock ?? 0),
      sortOrder: Number(row.sort_order ?? 0),
    }));

    return {
      ...toPublicCollectionSummary(collection, mapped.length),
      layoutConfig: collection.layoutConfig ?? null,
      products: mapped,
    };
  }

  // Lấy danh sách phân trang chiến dịch cho Admin trực tiếp bằng SQL WHERE + LIMIT/OFFSET (tránh kéo toàn bộ chiến dịch ENDED lên RAM)
  async listAdmin(query: ListAdminCollectionsQueryDto): Promise<{
    items: AdminCollectionItem[];
    page: number;
    total: number;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const now = new Date();

    // Bước 1: Dựng điều kiện lọc theo 7 trạng thái vòng đời (hoặc ACTIVE = loại trừ ENDED) ngay tại PostgreSQL
    const qb = this.collectionRepo
      .createQueryBuilder('c')
      .orderBy('c.priority', 'ASC')
      .addOrderBy('c.createdAt', 'DESC');

    switch (query.status) {
      case 'ACTIVE':
        qb.where('(c.isActive = false OR c.endDate > :now)', { now });
        break;
      case 'DRAFT':
        qb.where('c.isActive = false AND c.publishedAt IS NULL');
        break;
      case 'DISABLED':
        qb.where('c.isActive = false AND c.publishedAt IS NOT NULL');
        break;
      case 'ENDED':
        qb.where('c.isActive = true AND c.endDate <= :now', { now });
        break;
      case 'LIVE':
        qb.where('c.isActive = true AND c.startDate <= :now AND c.endDate > :now', {
          now,
        });
        break;
      case 'UPCOMING':
        qb.where(
          'c.isActive = true AND c.endDate > :now AND c.startDate > :now AND c.registrationStart > :now',
          { now },
        );
        break;
      case 'OPEN':
        qb.where(
          'c.isActive = true AND c.startDate > :now AND c.registrationStart <= :now AND c.registrationDeadline >= :now',
          { now },
        );
        break;
      case 'SCHEDULED':
        qb.where(
          'c.isActive = true AND c.startDate > :now AND c.registrationDeadline < :now',
          { now },
        );
        break;
      default:
        break;
    }

    // Bước 2: Cắt trang bằng SQL SKIP/TAKE và đếm tổng trong 1 lượt
    const [pageCollections, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Bước 3: Chỉ đếm PENDING/APPROVED cho đúng các bản ghi trên trang hiện tại
    const counts = await this.getCountsByCollectionIds(
      pageCollections.map((c) => c.id),
    );

    const items = pageCollections.map((c) =>
      toAdminCollectionItem(
        c,
        counts.get(c.id) ?? { pendingCount: 0, approvedCount: 0 },
        now,
      ),
    );

    return { items, page, total };
  }

  // Lấy danh sách chiến dịch đang kích hoạt cho HTX kèm sản phẩm HTX đã nộp (ẩn chiến dịch ENDED nếu HTX chưa từng tham gia)
  async listForHtx(coopId: string): Promise<HtxCollectionItem[]> {
    // Bước 1: Lấy tất cả chiến dịch đang bật (isActive = true)
    const now = new Date();
    const collections = await this.collectionRepo.find({
      where: { isActive: true },
      order: { priority: 'ASC', startDate: 'DESC' },
    });

    if (collections.length === 0) return [];
    const collectionIds = collections.map((c) => c.id);

    // Bước 2: Chạy song song truy vấn bộ đếm tổng và danh sách sản phẩm chính HTX này đã nộp
    const [counts, mySubmissionRows] = await Promise.all([
      this.getCountsByCollectionIds(collectionIds),
      this.collectionProductRepo.manager.query(
        `
        SELECT
          cp.collection_id,
          cp.product_id,
          p.name AS product_name,
          (
            SELECT pi.image_url
            FROM product_images pi
            WHERE pi.product_id = p.id
            ORDER BY pi.sort_order ASC
            LIMIT 1
          ) AS thumbnail_url,
          c.cooperative_name,
          c.province_code,
          p.ocop_star,
          COALESCE(
            (
              SELECT SUM(pb.remaining_qty)
              FROM product_batches pb
              WHERE pb.product_id = p.id
                AND pb.remaining_qty > 0
                AND pb.expiry_date >= CURRENT_DATE
            ),
            0
          ) AS available_stock,
          (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq,
          (SELECT MIN(wt.unit_price) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS wholesale_price,
          p.weight_kg,
          p.description,
          oc.decision_number AS ocop_decision_number,
          oc.expiry_date::text AS ocop_cert_expiry,
          oc.cert_file_url AS ocop_cert_file_url,
          cp.status,
          cp.sort_order,
          cp.reject_reason,
          cp.submitted_at
        FROM collection_products cp
        INNER JOIN products p ON p.id = cp.product_id
        INNER JOIN cooperatives c ON c.id = p.coop_id
        LEFT JOIN LATERAL (
          SELECT decision_number, expiry_date, cert_file_url
          FROM ocop_certificates
          WHERE product_id = p.id AND status = $3
          ORDER BY expiry_date DESC, created_at DESC
          LIMIT 1
        ) oc ON true
        WHERE cp.collection_id = ANY($1::uuid[])
          AND p.coop_id = $2
        ORDER BY cp.submitted_at DESC
        `,
        [collectionIds, coopId, ApprovalStatus.APPROVED],
      ) as Promise<SubmissionRawRow[]>,
    ]);

    // Bước 3: Gom nhóm submission theo collectionId và lọc bỏ chiến dịch đã ENDED mà HTX không có sản phẩm nào
    const submissionsByCollection = new Map<string, CollectionSubmissionItem[]>();
    for (const row of mySubmissionRows) {
      const list = submissionsByCollection.get(row.collection_id) ?? [];
      list.push(toCollectionSubmissionItem(row));
      submissionsByCollection.set(row.collection_id, list);
    }

    return collections
      .map((c) => ({
        ...toAdminCollectionItem(
          c,
          counts.get(c.id) ?? { pendingCount: 0, approvedCount: 0 },
          now,
        ),
        mySubmissions: submissionsByCollection.get(c.id) ?? [],
      }))
      .filter(
        (item) =>
          item.computedStatus !== 'ENDED' || item.mySubmissions.length > 0,
      );
  }

  // Lấy danh sách sản phẩm HTX đã nộp vào 1 chiến dịch (kèm giá sỉ, mô tả & giấy chứng nhận OCOP mới nhất)
  async listSubmissions(
    collectionId: string,
    status?: CollectionSubmissionStatus,
  ): Promise<CollectionSubmissionItem[]> {
    const params: unknown[] = [collectionId, ApprovalStatus.APPROVED];
    let statusFilter = '';
    if (status) {
      params.push(status);
      statusFilter = `AND cp.status = $${params.length}`;
    }

    const rows = (await this.collectionProductRepo.manager.query(
      `
      SELECT
        cp.collection_id,
        cp.product_id,
        p.name AS product_name,
        (
          SELECT pi.image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.sort_order ASC
          LIMIT 1
        ) AS thumbnail_url,
        c.cooperative_name,
        c.province_code,
        p.ocop_star,
        COALESCE(
          (
            SELECT SUM(pb.remaining_qty)
            FROM product_batches pb
            WHERE pb.product_id = p.id
              AND pb.remaining_qty > 0
              AND pb.expiry_date >= CURRENT_DATE
          ),
          0
        ) AS available_stock,
        (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq,
        (SELECT MIN(wt.unit_price) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS wholesale_price,
        p.weight_kg,
        p.description,
        oc.decision_number AS ocop_decision_number,
        oc.expiry_date::text AS ocop_cert_expiry,
        oc.cert_file_url AS ocop_cert_file_url,
        cp.status,
        cp.sort_order,
        cp.reject_reason,
        cp.submitted_at
      FROM collection_products cp
      INNER JOIN products p ON p.id = cp.product_id
      INNER JOIN cooperatives c ON c.id = p.coop_id
      LEFT JOIN LATERAL (
        SELECT decision_number, expiry_date, cert_file_url
        FROM ocop_certificates
        WHERE product_id = p.id AND status = $2
        ORDER BY expiry_date DESC, created_at DESC
        LIMIT 1
      ) oc ON true
      WHERE cp.collection_id = $1
        ${statusFilter}
      ORDER BY cp.sort_order ASC, cp.submitted_at DESC
      `,
      params,
    )) as SubmissionRawRow[];

    return rows.map(toCollectionSubmissionItem);
  }

  // Lấy thông tin chi tiết 1 bản ghi đăng ký sản phẩm theo cặp (collectionId, productId)
  async getSubmissionItem(
    collectionId: string,
    productId: string,
  ): Promise<CollectionSubmissionItem | null> {
    const rows = (await this.collectionProductRepo.manager.query(
      `
      SELECT
        cp.collection_id,
        cp.product_id,
        p.name AS product_name,
        (
          SELECT pi.image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.sort_order ASC
          LIMIT 1
        ) AS thumbnail_url,
        c.cooperative_name,
        c.province_code,
        p.ocop_star,
        COALESCE(
          (
            SELECT SUM(pb.remaining_qty)
            FROM product_batches pb
            WHERE pb.product_id = p.id
              AND pb.remaining_qty > 0
              AND pb.expiry_date >= CURRENT_DATE
          ),
          0
        ) AS available_stock,
        (SELECT MIN(wt.min_quantity) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS moq,
        (SELECT MIN(wt.unit_price) FROM wholesale_tiers wt WHERE wt.product_id = p.id) AS wholesale_price,
        p.weight_kg,
        p.description,
        oc.decision_number AS ocop_decision_number,
        oc.expiry_date::text AS ocop_cert_expiry,
        oc.cert_file_url AS ocop_cert_file_url,
        cp.status,
        cp.sort_order,
        cp.reject_reason,
        cp.submitted_at
      FROM collection_products cp
      INNER JOIN products p ON p.id = cp.product_id
      INNER JOIN cooperatives c ON c.id = p.coop_id
      LEFT JOIN LATERAL (
        SELECT decision_number, expiry_date, cert_file_url
        FROM ocop_certificates
        WHERE product_id = p.id AND status = $3
        ORDER BY expiry_date DESC, created_at DESC
        LIMIT 1
      ) oc ON true
      WHERE cp.collection_id = $1 AND cp.product_id = $2
      LIMIT 1
      `,
      [collectionId, productId, ApprovalStatus.APPROVED],
    )) as SubmissionRawRow[];

    return rows[0] ? toCollectionSubmissionItem(rows[0]) : null;
  }

  // Lấy bộ đếm PENDING và APPROVED cho duy nhất 1 chiến dịch
  async getCountsForOne(
    collectionId: string,
  ): Promise<{ pendingCount: number; approvedCount: number }> {
    const map = await this.getCountsByCollectionIds([collectionId]);
    return map.get(collectionId) ?? { pendingCount: 0, approvedCount: 0 };
  }

  // Lấy danh sách submission tương ứng với tập productIds trong 1 chiến dịch (dùng sau khi HTX nộp hàng loạt)
  async findSubmissionsByIds(
    collectionId: string,
    productIds: string[],
  ): Promise<CollectionSubmissionItem[]> {
    if (productIds.length === 0) return [];
    const all = await this.listSubmissions(collectionId);
    const idSet = new Set(productIds);
    return all.filter((item) => idSet.has(item.productId));
  }

  // Đếm tổng số sản phẩm đang ở trạng thái hoạt động (PENDING/APPROVED) trong 1 chiến dịch
  countActiveSubmissions(collectionId: string): Promise<number> {
    return this.collectionProductRepo.count({
      where: {
        collectionId,
        status: In(['PENDING', 'APPROVED']),
      },
    });
  }
}

