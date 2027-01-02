import { Module } from '@nestjs/common';
import { SeoController } from './seo.controller.js';
import { SeoQueryRepository } from './repositories/seo-query.repository.js';
import { GetSitemapUseCase } from './use-cases/get-sitemap.use-case.js';

/** Module công khai cho GET /api/v1/seo/sitemap.xml. */
@Module({
  controllers: [SeoController],
  providers: [SeoQueryRepository, GetSitemapUseCase],
})
export class SeoModule {}
