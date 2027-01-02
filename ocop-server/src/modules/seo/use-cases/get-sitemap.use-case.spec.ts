import {
  BadRequestException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sitemapPaths, sitemapXml } from '../mappers/sitemap.mapper.js';
import { SeoQueryRepository } from '../repositories/seo-query.repository.js';
import { GetSitemapUseCase } from './get-sitemap.use-case.js';

const origin = 'https://ocop.example';
const listPublicPages = vi.fn<SeoQueryRepository['listPublicPages']>();

function createUseCase(site: string) {
  return new GetSitemapUseCase(
    { listPublicPages } as unknown as SeoQueryRepository,
    new ConfigService({ FRONTEND_URL: site }),
  );
}

describe('GET /api/v1/seo/sitemap.xml', () => {
  beforeEach(() => listPublicPages.mockReset());

  it('dùng origin chính, bỏ đường dẫn sai và loại URL trùng', async () => {
    listPublicPages.mockResolvedValue([
      { section: 'stories', identifier: 'tra' },
      { section: 'stories', identifier: 'tra' },
      { section: 'stories', identifier: '../login' },
      { section: 'collections', identifier: 'tet' },
    ]);
    const xml = await createUseCase(
      origin + '/,http://localhost:5173',
    ).execute();
    expect(xml).toContain('<loc>' + origin + '/</loc>');
    expect(xml).toContain('<loc>' + origin + '/collections/tet</loc>');
    expect(xml.match(/<url>/g)).toHaveLength(5);
    expect(xml.match(/\/stories\/tra</g)).toHaveLength(1);
    expect(xml).not.toMatch(/localhost|login/);
  });

  it('không đọc DB khi cấu hình hoặc số trang sai', async () => {
    await expect(createUseCase('file:///').execute()).rejects.toThrow(
      ServiceUnavailableException,
    );
    for (const page of ['0', '-1', '1.5', '1e2', '']) {
      await expect(createUseCase(origin).execute(page)).rejects.toThrow(
        BadRequestException,
      );
    }
    expect(listPublicPages).not.toHaveBeenCalled();
  });

  it('trả 404 khi yêu cầu trang không tồn tại', async () => {
    listPublicPages.mockResolvedValue([]);
    await expect(createUseCase(origin).execute('2')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('tự tách sitemap, không lặp URL ở ranh giới', () => {
    const paths = sitemapPaths(
      Array.from({ length: 9998 }, (_, i) => ({
        section: 'stories',
        identifier: 'bai-' + i,
      })),
    );
    const index = sitemapXml(origin, paths);
    expect(index).toContain('<sitemapindex');
    expect(index).toContain(origin + '/sitemap.xml?page=2');
    const first = sitemapXml(origin, paths, 1);
    const last = sitemapXml(origin, paths, 2);
    expect(first?.match(/<url>/g)).toHaveLength(10000);
    expect(first).not.toContain('bai-9997');
    expect(last?.match(/<url>/g)).toHaveLength(1);
    expect(last).toContain('bai-9997');
  });
});
