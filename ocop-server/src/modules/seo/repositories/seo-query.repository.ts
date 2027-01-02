import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { getTodayVnDateString } from '../../../common/utils/vn-date.util.js';
import type { SitemapRow } from '../interfaces/sitemap.interface.js';

/**
 * Truy vấn cho GET /api/v1/seo/sitemap.xml. Chỉ lấy ID và slug công khai.
 * Một truy vấn dùng chung điều kiện duyệt HTX, không tải ảnh hoặc nội dung bài.
 */
@Injectable()
export class SeoQueryRepository {
  constructor(private readonly db: DataSource) {}

  // Đồng bộ điều kiện với API chi tiết. Lô hết hàng vẫn có trang sản phẩm.
  listPublicPages(): Promise<SitemapRow[]> {
    return this.db.query(
      `WITH public_coops AS (
         SELECT c.id FROM cooperatives c
         JOIN users u ON u.id = c.user_id
         WHERE c.approval_status = 'APPROVED' AND u.account_status = 'ACTIVE'
       )
       SELECT 'cooperatives' AS section, id::text AS identifier FROM public_coops
       UNION ALL
       SELECT 'products', p.id::text FROM products p
         JOIN public_coops c ON c.id = p.coop_id
         WHERE p.is_active AND EXISTS (
           SELECT 1 FROM ocop_certificates cert
           WHERE cert.product_id = p.id AND cert.status = 'APPROVED'
             AND cert.expiry_date >= $1::date
         )
       UNION ALL
       SELECT 'stories', slug FROM stories
         WHERE status = 'PUBLISHED' AND slug <> 'manage'
       UNION ALL
       SELECT 'collections', slug FROM collections
         WHERE is_active AND start_date <= NOW() AND end_date > NOW()
       ORDER BY section, identifier`,
      [getTodayVnDateString()],
    );
  }
}
