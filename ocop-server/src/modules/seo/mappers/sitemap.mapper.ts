import type { SitemapRow } from '../interfaces/sitemap.interface.js';

// Chia file nhỏ để mỗi tài liệu nằm dưới giới hạn số URL và kích thước sitemap.
const PAGE_SIZE = 10000;
const XMLNS = 'http://www.sitemaps.org/schemas/sitemap/0.9';

// Chỉ ghép đường dẫn cùng website. Không đưa chuỗi truy vấn hoặc slug điều hướng vào XML.
export function sitemapPaths(rows: SitemapRow[]): string[] {
  const paths = new Set(['/', '/products', '/stories']);
  for (const { section, identifier } of rows) {
    if (!identifier || /[/\\?#]|^\.{1,2}$/.test(identifier)) continue;
    paths.add('/' + section + '/' + encodeURIComponent(identifier));
  }
  return [...paths];
}

// Link đến sitemap con luôn nằm trên tên miền frontend.
export function sitemapXml(origin: string, paths: string[], page?: number) {
  const index = page === undefined && paths.length > PAGE_SIZE;
  const root = index ? 'sitemapindex' : 'urlset';
  const tag = index ? 'sitemap' : 'url';
  const start = ((page ?? 1) - 1) * PAGE_SIZE;
  const entries = index
    ? Array.from(
        { length: Math.ceil(paths.length / PAGE_SIZE) },
        (_, i) => '/sitemap.xml?page=' + (i + 1),
      )
    : paths.slice(start, start + PAGE_SIZE);
  if (!entries.length) return null;
  const body = entries.map((path) => {
    const loc = (origin + path)
      .replaceAll('&', '&amp;')
      .replaceAll("'", '&apos;');
    return `<${tag}><loc>${loc}</loc></${tag}>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="${XMLNS}">`,
    ...body,
    `</${root}>`,
  ].join('\n');
}
