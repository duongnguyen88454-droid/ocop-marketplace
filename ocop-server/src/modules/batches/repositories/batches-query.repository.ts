import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SubOrderItem } from '../../orders/entities/sub-order-item.entity.js';
import { ProductBatch } from '../entities/product-batch.entity.js';
import type {
  BatchTraceRawRow,
  FindHtxInventoryParams,
  FindProductBatchesParams,
  HtxInventorySummaryRow,
} from '../interfaces/batch.interface.js';
import {
  addDaysToIsoDate,
  getTodayIsoDate,
} from '../mappers/batch.mapper.js';

/**
 * Repository chuyên trách các truy vấn ĐỌC (Query) cho bảng `product_batches`.
 */
@Injectable()
export class BatchesQueryRepository {
  constructor(
    @InjectRepository(ProductBatch)
    private readonly batchRepo: Repository<ProductBatch>,
  ) {}

  // Lấy danh sách phân trang các lô hàng của 1 sản phẩm (hỗ trợ lọc keyword mã lô & stockStatus)
  async findProductBatches(
    params: FindProductBatchesParams,
  ): Promise<{ batches: ProductBatch[]; total: number; usedBatchIds: Set<string> }> {
    const today = getTodayIsoDate();
    const warningCutoff = addDaysToIsoDate(today, params.expiringInDays);

    const qb = this.batchRepo
      .createQueryBuilder('batch')
      .where('batch.productId = :productId', { productId: params.productId });

    if (params.keyword) {
      qb.andWhere('batch.batchCode ILIKE :kw', { kw: `%${params.keyword}%` });
    }

    if (params.stockStatus === 'EXPIRED') {
      qb.andWhere('batch.expiryDate < :today', { today });
    } else if (params.stockStatus === 'OUT_OF_STOCK') {
      qb.andWhere('batch.expiryDate >= :today', { today }).andWhere(
        'batch.remainingQty <= 0',
      );
    } else if (params.stockStatus === 'EXPIRING_SOON') {
      qb.andWhere('batch.expiryDate >= :today', { today })
        .andWhere('batch.expiryDate <= :warningCutoff', { warningCutoff })
        .andWhere('batch.remainingQty > 0');
    } else if (params.stockStatus === 'IN_STOCK') {
      qb.andWhere('batch.expiryDate > :warningCutoff', {
        warningCutoff,
      }).andWhere('batch.remainingQty > 0');
    }

    qb.orderBy('batch.expiryDate', 'ASC')
      .addOrderBy('batch.createdAt', 'DESC')
      .skip((params.page - 1) * params.limit)
      .take(params.limit);

    const [batches, total] = await qb.getManyAndCount();
    // Chỉ lấy mã lô từng xuất hiện trong đơn hàng trên trang hiện tại.
    const rows = batches.length
      ? await this.batchRepo.manager
          .createQueryBuilder(SubOrderItem, 'item')
          .select('item.batchId', 'batchId')
          .distinct(true)
          .where({ batchId: In(batches.map((batch) => batch.id)) })
          .getRawMany<{ batchId: string }>()
      : [];
    const usedBatchIds = new Set(rows.map((row) => row.batchId));
    return { batches, total, usedBatchIds };
  }

  // Tổng quan tồn kho gom theo từng sản phẩm của HTX (chỉ cộng các lô chưa hết hạn)
  // Dùng CTE SQL có tham số hóa ($1, $2...) vì TypeORM không hỗ trợ gọn GROUP BY + FILTER (WHERE ...) + đếm tổng phân trang
  async findHtxInventorySummary(
    params: FindHtxInventoryParams,
  ): Promise<{ rows: HtxInventorySummaryRow[]; total: number }> {
    // Bước 1: Tính ngày hôm nay ($2) và mốc cảnh báo sắp hết hạn = hôm nay + expiringInDays ($3)
    const today = getTodayIsoDate();
    const warningCutoff = addDaysToIsoDate(today, params.expiringInDays);

    // Bước 2: Gom mảng tham số truyền vào SQL (chống SQL Injection) và điều kiện lọc trên bảng products
    // Thứ tự cố định: $1 = coopId, $2 = today, $3 = warningCutoff
    const queryValues: unknown[] = [params.coopId, today, warningCutoff];
    const productWhereClauses: string[] = ['p.coop_id = $1'];

    // Nếu có keyword -> lọc gần đúng theo tên sản phẩm (không phân biệt hoa/thường)
    if (params.keyword) {
      queryValues.push(`%${params.keyword}%`);
      productWhereClauses.push(`p.name ILIKE $${queryValues.length}`);
    }

    // Bước 3: Tạo điều kiện lọc sau khi đã gom nhóm tồn kho (áp dụng lên bảng tạm `summary`)
    const summaryWhereClauses: string[] = ['1 = 1'];

    if (params.inventoryStatus === 'OUT_OF_STOCK') {
      summaryWhereClauses.push('s.total_remaining_qty <= 0');
    } else if (params.inventoryStatus === 'LOW_STOCK') {
      queryValues.push(params.lowStockThreshold);
      summaryWhereClauses.push(
        `s.total_remaining_qty > 0 AND s.total_remaining_qty <= $${queryValues.length}`,
      );
    } else if (params.inventoryStatus === 'IN_STOCK') {
      queryValues.push(params.lowStockThreshold);
      summaryWhereClauses.push(
        `s.total_remaining_qty > $${queryValues.length}`,
      );
    }

    // Lọc sản phẩm có ít nhất 1 lô sắp hết hạn (true) hoặc không có lô nào sắp hết hạn (false)
    if (params.hasExpiringSoon === true) {
      summaryWhereClauses.push('s.expiring_soon_batch_count > 0');
    } else if (params.hasExpiringSoon === false) {
      summaryWhereClauses.push('s.expiring_soon_batch_count = 0');
    }

    // Bước 4: CTE tạo bảng tạm `summary` — mỗi dòng là 1 sản phẩm đã tổng hợp các chỉ số tồn kho từ các lô còn hạn
    // Dùng LEFT JOIN để sản phẩm chưa nhập lô nào vẫn hiện lên với tổng tồn = 0 (OUT_OF_STOCK)
    const cteSql = `
      WITH summary AS (
        SELECT
          p.id AS product_id,
          p.name AS product_name,
          p.is_active AS is_active,
          p.created_at AS created_at,
          -- Tổng số lượng còn lại (chỉ cộng các lô chưa hết hạn >= $2 và remaining_qty > 0)
          COALESCE(
            SUM(
              CASE
                WHEN b.expiry_date >= $2::date AND b.remaining_qty > 0
                  THEN b.remaining_qty
                ELSE 0
              END
            ),
            0
          )::int AS total_remaining_qty,
          -- Số lô đang còn hạn và còn hàng
          COUNT(b.id) FILTER (
            WHERE b.expiry_date >= $2::date AND b.remaining_qty > 0
          )::int AS active_batch_count,
          -- Số lô còn hàng nhưng sắp hết hạn trong vòng expiringInDays ($2 <= HSD <= $3)
          COUNT(b.id) FILTER (
            WHERE b.expiry_date >= $2::date
              AND b.expiry_date <= $3::date
              AND b.remaining_qty > 0
          )::int AS expiring_soon_batch_count,
          -- Hạn sử dụng gần nhất trong các lô còn hạn & còn hàng (hết hàng -> NULL)
          MIN(b.expiry_date) FILTER (
            WHERE b.expiry_date >= $2::date AND b.remaining_qty > 0
          ) AS nearest_expiry_date
        FROM products p
        LEFT JOIN product_batches b ON b.product_id = p.id
        WHERE ${productWhereClauses.join(' AND ')}
        GROUP BY p.id, p.name, p.is_active, p.created_at
      )
    `;

    const summaryWhereSql = summaryWhereClauses.join(' AND ');

    // Bước 5: Gộp đếm tổng (`COUNT(*) OVER()`) và lấy dữ liệu trang hiện tại trong 1 lượt SQL duy nhất (không chạy lặp CTE 2 lần)
    const limitParamIndex = queryValues.length + 1;
    const offsetParamIndex = queryValues.length + 2;
    const offset = (params.page - 1) * params.limit;

    const rawRows = (await this.batchRepo.manager.query(
      `${cteSql}
       SELECT
         s.product_id AS "productId",
         s.product_name AS "productName",
         s.is_active AS "isActive",
         s.total_remaining_qty AS "totalRemainingQty",
         s.active_batch_count AS "activeBatchCount",
         s.expiring_soon_batch_count AS "expiringSoonBatchCount",
         s.nearest_expiry_date AS "nearestExpiryDate",
         COUNT(*) OVER()::int AS "totalCount"
       FROM summary s
       WHERE ${summaryWhereSql}
       ORDER BY s.nearest_expiry_date ASC NULLS LAST, s.total_remaining_qty ASC, s.created_at DESC
       LIMIT $${limitParamIndex}
       OFFSET $${offsetParamIndex}`,
      [...queryValues, params.limit, offset],
    )) as (HtxInventorySummaryRow & { totalCount: number })[];

    if (rawRows.length === 0) {
      if (params.page <= 1) {
        return { rows: [], total: 0 };
      }
      const countResult = (await this.batchRepo.manager.query(
        `${cteSql}
         SELECT COUNT(*)::int AS total
         FROM summary s
         WHERE ${summaryWhereSql}`,
        queryValues,
      )) as { total: number }[];
      return { rows: [], total: Number(countResult[0]?.total ?? 0) };
    }

    const total = Number(rawRows[0].totalCount ?? 0);
    return { rows: rawRows, total };
  }

  // Truy xuất nguồn gốc công khai theo mã lô (JOIN sản phẩm, HTX, ảnh bìa đầu tiên và chứng nhận OCOP APPROVED mới nhất)
  async findTraceByBatchCode(
    batchCode: string,
  ): Promise<BatchTraceRawRow | null> {
    const rows = (await this.batchRepo.manager.query(
      `SELECT
         b.batch_code AS "batchCode",
         b.origin_date AS "originDate",
         b.expiry_date AS "expiryDate",
         p.id AS "productId",
         p.name AS "productName",
         p.ocop_star AS "ocopStar",
         img.image_url AS "productImage",
         c.cooperative_name AS "cooperativeName",
         c.address AS "cooperativeAddress",
         c.province_code AS "provinceCode",
         cert.star_rating AS "certStarRating",
         cert.decision_number AS "certDecisionNumber",
         cert.issue_date AS "certIssueDate",
         cert.expiry_date AS "certExpiryDate",
         cert.cert_file_url AS "certFileUrl"
       FROM product_batches b
       INNER JOIN products p ON p.id = b.product_id
       INNER JOIN cooperatives c ON c.id = p.coop_id
       LEFT JOIN LATERAL (
         SELECT pi.image_url
         FROM product_images pi
         WHERE pi.product_id = p.id
         ORDER BY pi.sort_order ASC, pi.created_at ASC
         LIMIT 1
       ) img ON true
       LEFT JOIN LATERAL (
         SELECT
           oc.star_rating,
           oc.decision_number,
           oc.issue_date,
           oc.expiry_date,
           oc.cert_file_url
         FROM ocop_certificates oc
         WHERE oc.product_id = p.id AND oc.status = 'APPROVED'
         ORDER BY oc.reviewed_at DESC NULLS LAST, oc.created_at DESC
         LIMIT 1
       ) cert ON true
       WHERE b.batch_code = $1
       LIMIT 1`,
      [batchCode],
    )) as BatchTraceRawRow[];

    return rows[0] ?? null;
  }
}

