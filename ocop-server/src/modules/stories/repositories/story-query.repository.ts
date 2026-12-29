import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { VietnamRegion } from '../../../common/constants/vietnam-provinces.constant.js';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { PublicProductCard } from '../../products/interfaces/public-product.interface.js';
import type { ListManageStoriesQueryDto } from '../dto/list-manage-stories.query.dto.js';
import type { ListPublicStoriesQueryDto } from '../dto/list-public-stories.query.dto.js';
import { Story } from '../entities/story.entity.js';
import type {
  ManageStoryItem,
  PublicStoryDetail,
  PublicStorySummary,
  StoryStatus,
} from '../interfaces/story.interface.js';
import {
  toPublicStoryDetail,
  toPublicStorySummary,
} from '../mappers/story.mapper.js';

interface AttachedProductRawRow {
  id: string;
  name: string;
  thumbnail_url: string | null;
  coop_id: string;
  cooperative_name: string;
  province_code: string;
  ocop_star: number | null;
  rating_avg: number | string;
  sold_count: number | string;
  is_perishable: boolean;
  weight_kg: number | string;
  min_unit_price: number | string | null;
  moq: number | string | null;
  available_stock: number | string | null;
}

interface ManageStoryRawRow {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  region: VietnamRegion | null;
  province_code: string | null;
  is_pinned: boolean;
  pin_order: number | null;
  coop_id: string | null;
  cooperative_name: string | null;
  seo_description: string | null;
  seo_title: string | null;
  published_at: Date | string | null;
  status: StoryStatus;
  has_pending_edit: boolean;
  reject_reason: string | null;
  product_ids: string[] | null;
  created_at: Date | string;
  updated_at: Date | string;
  total_count: number | string;
  pending_review_count: number | string | null;
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/**
 * Repository truy vấn đọc (Public Storefront & Manage Portal) cho phân hệ Câu chuyện HTX.
 */
@Injectable()
export class StoryQueryRepository {
  constructor(
    @InjectRepository(Story)
    private readonly storyRepo: Repository<Story>,
  ) {}

  async listPublic(
    query: ListPublicStoriesQueryDto,
  ): Promise<PaginatedResult<PublicStorySummary>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const qb = this.storyRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.cooperative', 'c')
      .where('s.status = :status', { status: 'PUBLISHED' });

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

    if (query.coopId) {
      // Sắp theo thứ tự ghim ưu tiên #1 -> #2 -> #3 trước, các bài thường xếp theo ngày xuất bản mới nhất
      qb.orderBy('s.pin_order', 'ASC', 'NULLS LAST').addOrderBy(
        's.published_at',
        'DESC',
      );
    } else {
      qb.orderBy('s.published_at', 'DESC').addOrderBy('s.created_at', 'DESC');
    }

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

  async findPublicDetailBySlug(slug: string): Promise<PublicStoryDetail | null> {
    const story = await this.storyRepo.findOne({
      where: { slug, status: 'PUBLISHED' },
      relations: { cooperative: true },
    });
    if (!story) return null;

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

    const products: PublicProductCard[] = productRows.map((row) => ({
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
    }));

    return toPublicStoryDetail(story, products);
  }

  /**
   * Truy vấn tối ưu 1 lượt (single round-trip) cho bảng quản lý HTX & Admin:
   * - KHÔNG kéo cột nặng `content` và `pending_payload` (chỉ trả cờ `has_pending_edit`)
   * - Gộp luôn `total_count` và `pending_review_count` trong cùng 1 câu SQL để giảm tải mạng lên Neon Cloud.
   */
  async listManage(
    query: ListManageStoriesQueryDto,
    scopedCoopId?: string,
  ): Promise<{
    items: ManageStoryItem[];
    total: number;
    page: number;
    pendingReviewCount: number | null;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: unknown[] = [];

    const addParam = (val: unknown): string => {
      params.push(val);
      return `$${params.length}`;
    };

    if (scopedCoopId) {
      conditions.push(`s.coop_id = ${addParam(scopedCoopId)}`);
    } else if (query.coopId) {
      conditions.push(`s.coop_id = ${addParam(query.coopId)}`);
    } else if (!query.status) {
      conditions.push(`s.status != 'DRAFT'`);
    }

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

    const pendingSelect = scopedCoopId
      ? `(SELECT COUNT(*)::int FROM stories sp_cnt WHERE sp_cnt.coop_id = ${addParam(scopedCoopId)} AND (sp_cnt.status = 'PENDING' OR sp_cnt.pending_payload IS NOT NULL))`
      : 'NULL::int';

    const limitParam = addParam(limit);
    const offsetParam = addParam(offset);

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

    const items: ManageStoryItem[] = rows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      coverImage: row.cover_image,
      region: row.region,
      provinceCode: row.province_code,
      isPinned: row.is_pinned,
      pinOrder: row.pin_order !== null ? Number(row.pin_order) : null,
      coopId: row.coop_id,
      cooperativeName: row.cooperative_name,
      seoDescription: row.seo_description,
      seoTitle: row.seo_title,
      publishedAt: row.published_at ? toIsoString(row.published_at) : null,
      status: row.status,
      hasPendingEdit: Boolean(row.has_pending_edit),
      pendingPayload: null,
      rejectReason: row.reject_reason,
      content: '',
      productIds: Array.isArray(row.product_ids) ? row.product_ids : [],
      createdAt: toIsoString(row.created_at),
      updatedAt: toIsoString(row.updated_at),
    }));

    const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
    const pendingReviewCount = scopedCoopId
      ? rows.length > 0
        ? Number(rows[0].pending_review_count ?? 0)
        : 0
      : null;

    return { items, total, page, pendingReviewCount };
  }
}
