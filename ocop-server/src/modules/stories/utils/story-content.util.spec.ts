import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  countMarkdownImages,
  slugifyVietnamese,
  validateStoryMarkdown,
} from './story-content.util.js';

describe('story-content.util', () => {
  it('chuyển tiêu đề tiếng Việt có dấu thành slug chuẩn SEO', () => {
    expect(
      slugifyVietnamese(
        'Hành trình hạt Gạo Nàng Hoa 9 — Đặc sản Gò Công (OCOP 4★)',
      ),
    ).toBe('hanh-trinh-hat-gao-nang-hoa-9-dac-san-go-cong-ocop-4');
  });

  it('đếm đúng số lượng ảnh Markdown và chặn khi vượt quá 8 ảnh', () => {
    const valid = Array.from(
      { length: 8 },
      (_, i) => `![Ảnh ${i + 1}](https://res.cloudinary.com/demo/image_${i}.jpg)`,
    ).join('\n\n');
    expect(countMarkdownImages(valid)).toBe(8);
    expect(() => validateStoryMarkdown(valid)).not.toThrow();

    const tooMany = `${valid}\n\n![Ảnh 9](https://res.cloudinary.com/demo/image_9.jpg)`;
    expect(() => validateStoryMarkdown(tooMany)).toThrow(BadRequestException);
  });

  it('chặn đường dẫn javascript: không an toàn trong Markdown', () => {
    expect(() =>
      validateStoryMarkdown('[Bấm vào đây](javascript:alert(1))'),
    ).toThrow(BadRequestException);
  });
});

