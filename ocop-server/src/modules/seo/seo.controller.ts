import { Controller, Get, Header, Query } from '@nestjs/common';
import { GetSitemapUseCase } from './use-cases/get-sitemap.use-case.js';

/**
 * GET /api/v1/seo/sitemap.xml công khai, không dùng Guard.
 * Liệt kê trang có thể lập chỉ mục và cho phép cache tối đa một giờ.
 */
@Controller('seo')
export class SeoController {
  constructor(private readonly sitemap: GetSitemapUseCase) {}

  // GET /api/v1/seo/sitemap.xml (XML công khai, 400 nếu sai số trang, 404 nếu không tồn tại)
  @Get('sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=3600')
  getSitemap(@Query('page') page?: string) {
    return this.sitemap.execute(page);
  }
}
