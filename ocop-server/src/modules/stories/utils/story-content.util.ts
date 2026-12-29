import { BadRequestException } from '@nestjs/common';
import {
  VIETNAM_PROVINCES_V2,
  type VietnamRegion,
} from '../../../common/constants/vietnam-provinces.constant.js';
import { MAX_STORY_IMAGES } from '../interfaces/story.interface.js';

const MAX_MARKDOWN_LENGTH = 100_000;
const MARKDOWN_IMAGE_REGEX = /!\[[^\]]*\]\(([^)]+)\)/g;
const UNSAFE_PROTOCOL_REGEX = /\(\s*(?:javascript|vbscript|data):/i;

/**
 * Chuyển tiêu đề tiếng Việt thành slug chuẩn SEO không dấu, nối bằng dấu gạch ngang.
 */
export function slugifyVietnamese(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);

  return normalized || `story-${Date.now()}`;
}

export function countMarkdownImages(markdown: string): number {
  const matches = markdown.match(MARKDOWN_IMAGE_REGEX);
  return matches ? matches.length : 0;
}

/**
 * Kiểm tra an toàn nội dung Markdown: giới hạn dung lượng, chặn protocol nguy hiểm và giới hạn tối đa 8 ảnh.
 */
export function validateStoryMarkdown(markdown: string): void {
  if (markdown.length > MAX_MARKDOWN_LENGTH) {
    throw new BadRequestException({
      code: 'INVALID_STORY_CONTENT',
      message: 'Nội dung câu chuyện vượt quá giới hạn cho phép',
    });
  }

  if (UNSAFE_PROTOCOL_REGEX.test(markdown)) {
    throw new BadRequestException({
      code: 'INVALID_STORY_CONTENT',
      message: 'Nội dung chứa đường dẫn không an toàn',
    });
  }

  const imageCount = countMarkdownImages(markdown);
  if (imageCount > MAX_STORY_IMAGES) {
    throw new BadRequestException({
      code: 'INVALID_STORY_CONTENT',
      message: `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh`,
    });
  }
}

export function resolveRegionFromProvinceCode(
  provinceCode: string | null | undefined,
): VietnamRegion | null {
  if (!provinceCode) return null;
  const found = VIETNAM_PROVINCES_V2.find((p) => p.code === provinceCode);
  return found?.region ?? null;
}

