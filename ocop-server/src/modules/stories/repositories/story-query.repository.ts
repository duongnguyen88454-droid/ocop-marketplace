import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListManageStoriesQueryDto } from '../dto/list-manage-stories.query.dto.js';
import type { ListPublicStoriesQueryDto } from '../dto/list-public-stories.query.dto.js';
import { Story } from '../entities/story.entity.js';
import type {
  AttachedProductRawRow,
  ListManageStoriesResult,
  ManageStoryRawRow,
} from '../interfaces/stories-repository.interface.js';
import type {
  PublicStoryDetail,
  PublicStorySummary,
} from '../interfaces/story.interface.js';
import {
  toAttachedProductCard,
  toManageStoryItemFromRaw,
  toPublicStoryDetail,
  toPublicStorySummary,
} from '../mappers/story.mapper.js';

/**
 * Repository chuyên trách các truy vấn ĐỌC (Query) cho phân hệ Câu chuyện HTX
 * (Public Storefront & Manage Portal cho HTX / ADMIN).
 */
@Injectable()
export class StoryQueryRepository {
  constructor(
    @InjectRepository(Story)
    private readonly storyRepo: Repository<Story>,
  ) {}

  // Lấy danh sách công khai câu chuyện đã xuất bản (`PUBLISHED`), hỗ trợ lọc vùng miền/tỉnh/HTX/từ khóa
  async listPublic(
    query: ListPublicStoriesQueryDto,
  ): Promise<PaginatedResult<PublicStorySummary>> {
    // Bước 1: Chuẩn hóa tham số phân trang và chỉ SELECT các cột tóm tắt (không kéo cột nặng `content`, `pending_payload`)
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const qb = this.storyRepo
      .createQueryBuilder('s')
      .select([
        's.id',
        's.title',
        's.slug',
        's.coverImage',
        's.region',
        's.provinceCode',
        's.isPinned',
        's.pinOrder',
        's.coopId',
        's.seoDescription',
        's.publishedAt',
        's.createdAt',
        'c.id',
        'c.cooperativeName',
      ])
      .leftJoin('s.cooperative', 'c')
      .where('s.status = :status', { status: 'PUBLISHED' });

    // Bước 2: Gắn các bộ lọc tùy chọn theo vùng miền, tỉnh, HTX và từ khóa tiêu đề/tên HTX
    if (query.region) {
      qb.andWhere('s.region = :region', { region: query.region });
    }
    if (query.provinceCode) {
      qb.andWhere('s.province_code = :provinceCode', {
        provinceCode: query.provinceCode,
      });
    }
    if (query.coopId) {
      qb.andWhere('s.coop_id = :coopId', { coopId: query.coopId });
    }
    if (query.keyword?.trim()) {
      const pattern = `%${query.keyword.trim()}%`;
      qb.andWhere(
        "(s.title ILIKE :pattern OR COALESCE(c.cooperative_name, '') ILIKE :pattern)",
        { pattern },
      );
    }

    // Bước 3: Sắp xếp — khi xem trên trang HTX (`coopId`) ưu tiên bài ghim #1 -> #2 -> #3 trước; ngược lại ưu tiên ngày xuất bản mới nhất
    if (query.coopId) {
      qb.orderBy('s.pin_order', 'ASC', 'NULLS LAST').addOrderBy(
        's.published_at',
        'DESC',
      );
    } else {
      qb.orderBy('s.published_at', 'DESC').addOrderBy('s.created_at', 'DESC');
    }

    // Bước 4: Truy vấn phân trang và ánh xạ sang bản tóm tắt công khai
    const [rows, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      items: rows.map(toPublicStorySummary),
      total,
      page,
    };
  }

  // Lấy chi tiết công khai 1 câu chuyện theo `slug` kèm danh sách sản phẩm OCOP đính kèm đang mở bán
  async findPublicDetailBySlug(slug: string): Promise<PublicStoryDetail | null> {
    // Bước 1: Tìm bài viết khớp `slug` đang ở trạng thái PUBLISHED (bài chưa xuất bản trả null -> use-case ném 404)
    const story = await this.storyRepo.findOne({
      where: { slug, status: 'PUBLISHED' },
      relations: { cooperative: true },
    });
    if (!story) return null;

    // Bước 2: Truy vấn SQL 1 lượt toàn bộ sản phẩm đính kèm còn hoạt động của HTX đã duyệt
    // (gộp ảnh đại diện đầu tiên, giá sỉ thấp nhất, MOQ và tổng tồn kho còn hạn >= hôm nay)
    const productRows = (await this.storyRepo.manager.query(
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
        ) AS available_stock
      FROM story_products sp
      INNER JOIN products p ON p.id = sp.product_id
      INNER JOIN cooperatives c ON c.id = p.coop_id
      WHERE sp.story_id = $1
        AND p.is_active = true
        AND c.approval_status = 'APPROVED'
      ORDER BY sp.sort_order ASC
      `,
      [story.id],
    )) as AttachedProductRawRow[];

    // Bước 3: Ánh xạ dòng thô sản phẩm sang `PublicProductCard` và gộp vào chi tiết câu chuyện
    const products = productRows.map(toAttachedProductCard);
    return toPublicStoryDetail(story, products);
  }

  /**
   * Truy vấn tối ưu 1 lượt (single round-trip) cho bảng quản lý HTX & Admin:
   * - KHÔNG kéo cột nặng `content` và `pending_payload` (chỉ trả cờ `has_pending_edit`)
   * - Gộp luôn `total_count` (window function `COUNT(*) OVER()`) và `pending_review_count` trong cùng 1 câu SQL để giảm tải mạng lên Neon Cloud.
   */
  async listManage(
    query: ListManageStoriesQueryDto,
    scopedCoopId?: string,
  ): Promise<ListManageStoriesResult> {
    // Bước 1: Tính tham số phân trang và khởi tạo mảng điều kiện + tham số hóa ($1, $2...) chống SQL Injection
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: unknown[] = [];

    // Helper đẩy giá trị vào mảng tham số và trả về placeholder `$n`
    const addParam = (val: unknown): string => {
      params.push(val);
      return `$${params.length}`;
    };

    // Bước 2: Phạm vi dữ liệu — HTX chỉ thấy bài của mình; ADMIN mặc định ẩn bản nháp DRAFT của HTX trừ khi lọc tường minh
    if (scopedCoopId) {
      conditions.push(`s.coop_id = ${addParam(scopedCoopId)}`);
    } else if (query.coopId) {
      conditions.push(`s.coop_id = ${addParam(query.coopId)}`);
    } else if (!query.status) {
      conditions.push(`s.status != 'DRAFT'`);
    }

    // Bước 3: Gắn các bộ lọc trạng thái, bản sửa chờ duyệt, vùng miền và từ khóa tìm kiếm
    if (query.status) {
      conditions.push(`s.status = ${addParam(query.status)}`);
    }
    if (query.hasPendingEdit === true) {
      conditions.push('s.pending_payload IS NOT NULL');
    } else if (query.hasPendingEdit === false) {
      conditions.push('s.pending_payload IS NULL');
    }
    if (query.region) {
      conditions.push(`s.region = ${addParam(query.region)}`);
    }
    if (query.keyword?.trim()) {
      const p = addParam(`%${query.keyword.trim()}%`);
      conditions.push(
        `(s.title ILIKE ${p} OR COALESCE(c.cooperative_name, '') ILIKE ${p})`,
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Bước 4: Nếu là HTX -> tính luôn tổng số yêu cầu đang chờ duyệt (bài PENDING hoặc bài PUBLISHED có pending_payload)
    const pendingSelect = scopedCoopId
      ? `(SELECT COUNT(*)::int FROM stories sp_cnt WHERE sp_cnt.coop_id = ${addParam(scopedCoopId)} AND (sp_cnt.status = 'PENDING' OR sp_cnt.pending_payload IS NOT NULL))`
      : 'NULL::int';

    const limitParam = addParam(limit);
    const offsetParam = addParam(offset);

    // Bước 5: Thực thi câu SQL 1 lượt lấy danh sách trang hiện tại kèm `product_ids`, `total_count` và `pending_review_count`
    const rows = (await this.storyRepo.manager.query(
      `
      SELECT
        s.id,
        s.title,
        s.slug,
        s.cover_image,
        s.region,
        s.province_code,
        s.is_pinned,
        s.pin_order,
        s.coop_id,
        c.cooperative_name,
        s.seo_description,
        s.seo_title,
        s.published_at,
        s.status,
        (s.pending_payload IS NOT NULL) AS has_pending_edit,
        s.reject_reason,
        COALESCE(
          (
            SELECT ARRAY_AGG(sp.product_id ORDER BY sp.sort_order ASC)
            FROM story_products sp
            WHERE sp.story_id = s.id
          ),
          '{}'::uuid[]
        ) AS product_ids,
        s.created_at,
        s.updated_at,
        COUNT(*) OVER()::int AS total_count,
        ${pendingSelect} AS pending_review_count
      FROM stories s
      LEFT JOIN cooperatives c ON c.id = s.coop_id
      ${whereClause}
      ORDER BY s.updated_at DESC
      LIMIT ${limitParam} OFFSET ${offsetParam}
      `,
      params,
    )) as ManageStoryRawRow[];

    // Bước 6: Ánh xạ dữ liệu thô sang `ManageStoryItem` và trích xuất `total`, `pendingReviewCount`
    const items = rows.map(toManageStoryItemFromRaw);
    const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
    const pendingReviewCount = scopedCoopId
      ? rows.length > 0
        ? Number(rows[0].pending_review_count ?? 0)
        : 0
      : null;

    return { items, total, page, pendingReviewCount };
  }
}
