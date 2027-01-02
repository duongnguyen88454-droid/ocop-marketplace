// Escape ký tự đặc biệt HTML nhằm đảm bảo an toàn XSS trước khi chuyển đổi Markdown
export function escapeEmailHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Chuyển đổi định dạng inline Markdown (**đậm**, *nghiêng*, <u>gạch chân</u>, [nhãn](https://...)) sang HTML inline CSS
function renderInlineMarkdown(rawLine: string): string {
  let html = escapeEmailHtml(rawLine);

  // Chỉ cho phép thẻ <u>...</u> mà MDXEditor sinh ra khi bấm Gạch chân
  html = html.replace(/&lt;u&gt;([\s\S]+?)&lt;\/u&gt;/gi, '<u>$1</u>');

  // Link Markdown [nhãn](http/https) — chặn mọi scheme nguy hiểm như javascript:
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#15803d;font-weight:600;text-decoration:underline;">$1</a>',
  );
  // Gỡ mọi cú pháp link dùng scheme không hợp lệ (ví dụ javascript:...) về nhãn chữ thuần
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');

  // Mã ngắn nội tuyến `code`
  html = html.replace(
    /`([^`]+)`/g,
    '<code style="padding:1px 5px;border-radius:4px;background-color:#f3f4f6;font-size:13px;">$1</code>',
  );

  // In đậm **text** hoặc __text__
  html = html.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong style="font-weight:700;color:#111827;">$1</strong>',
  );
  html = html.replace(
    /__([^_]+)__/g,
    '<strong style="font-weight:700;color:#111827;">$1</strong>',
  );

  // In nghiêng *text* hoặc _text_
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/(^|\s)_([^_]+)_(?=\s|$|[.,!?;:])/g, '$1<em>$2</em>');

  return html;
}

/**
 * Chuyển đổi nội dung Markdown lời nhắn sang HTML inline CSS tương thích Gmail/Outlook.
 * Hỗ trợ: tiêu đề (#/##/###), danh sách (- / 1.), trích dẫn (>), đường kẻ ngang (---), đậm/nghiêng/gạch chân/link.
 */
export function renderEmailMarkdownToHtml(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const blocks: string[] = [];
  let listType: 'ul' | 'ol' | null = null;
  let listItems: string[] = [];

  const flushList = () => {
    if (!listType || listItems.length === 0) return;
    blocks.push(
      `<${listType} style="margin:0 0 14px 0;padding-left:22px;font-size:15px;line-height:1.65;color:#2f3a32;">${listItems.join('')}</${listType}>`,
    );
    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Đường kẻ ngang --- hoặc ***
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushList();
      blocks.push(
        '<hr style="margin:16px 0;border:0;border-top:1px solid #e5e7eb;" />',
      );
      continue;
    }

    // Danh sách không thứ tự (- hoặc *)
    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(
        `<li style="margin:0 0 6px 0;">${renderInlineMarkdown(ulMatch[1])}</li>`,
      );
      continue;
    }

    // Danh sách có thứ tự (1. 2. ...)
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(
        `<li style="margin:0 0 6px 0;">${renderInlineMarkdown(olMatch[1])}</li>`,
      );
      continue;
    }

    flushList();

    // Tiêu đề (# / ## / ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const fontSize = level === 1 ? '20px' : level === 2 ? '18px' : '16px';
      const tag = level === 1 ? 'h2' : level === 2 ? 'h2' : 'h3';
      blocks.push(
        `<${tag} style="margin:16px 0 8px 0;font-size:${fontSize};line-height:1.35;font-weight:700;color:#111827;">${renderInlineMarkdown(headingMatch[2])}</${tag}>`,
      );
      continue;
    }

    // Trích dẫn (> ...)
    const quoteMatch = trimmed.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      blocks.push(
        `<blockquote style="margin:0 0 14px 0;padding:8px 14px;border-left:3px solid #15803d;background-color:#f8faf8;font-size:14px;line-height:1.6;color:#4b5563;">${renderInlineMarkdown(quoteMatch[1])}</blockquote>`,
      );
      continue;
    }

    blocks.push(
      `<p style="margin:0 0 12px 0;font-size:15px;line-height:1.65;color:#2f3a32;">${renderInlineMarkdown(trimmed)}</p>`,
    );
  }

  flushList();
  return blocks.join('');
}

// Gỡ cú pháp Markdown cơ bản để sinh bản Plain Text gọn gàng cho email client không hỗ trợ HTML
export function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/<\/?u>/gi, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)')
    .replace(/[*_`>#]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
