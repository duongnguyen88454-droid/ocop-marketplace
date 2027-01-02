import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sitemapPaths, sitemapXml } from '../mappers/sitemap.mapper.js';
import { SeoQueryRepository } from '../repositories/seo-query.repository.js';

/** Dựng XML cho GET /api/v1/seo/sitemap.xml theo địa chỉ frontend chính. */
@Injectable()
export class GetSitemapUseCase {
  constructor(
    private readonly repo: SeoQueryRepository,
    private readonly config: ConfigService,
  ) {}

  async execute(page?: string): Promise<string> {
    // Bước 1: Chặn số trang không hợp lệ (400) trước khi đọc dữ liệu.
    if (
      page !== undefined &&
      (typeof page !== 'string' || !/^[1-9]\d{0,4}$/.test(page))
    ) {
      throw new BadRequestException('Số trang sitemap không hợp lệ');
    }
    const site = this.config.get<string>('FRONTEND_URL')?.split(',')[0].trim();
    if (!site || !URL.canParse(site) || !/^https?:\/\//.test(site)) {
      throw new ServiceUnavailableException('Chưa cấu hình FRONTEND_URL');
    }
    // Bước 2: Không dùng Host của request để sinh liên kết. Trang ngoài phạm vi trả 404.
    const paths = sitemapPaths(await this.repo.listPublicPages());
    const xml = sitemapXml(
      new URL(site).origin,
      paths,
      page ? Number(page) : undefined,
    );
    if (!xml) throw new NotFoundException('Không có trang sitemap này');
    return xml;
  }
}
