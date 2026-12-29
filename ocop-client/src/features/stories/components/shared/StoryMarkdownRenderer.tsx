import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface StoryMarkdownRendererProps {
  markdown: string
}

// Bộ hiển thị Markdown siêu nhẹ & an toàn XSS cho trang đọc Buyer và khung Live Preview
export function StoryMarkdownRenderer({
  markdown,
}: StoryMarkdownRendererProps) {
  if (!markdown.trim()) {
    return (
      <p className="py-6 text-sm italic text-muted-foreground">
        Nội dung câu chuyện sẽ hiển thị tại đây khi bạn bắt đầu soạn thảo...
      </p>
    )
  }

  return (
    <div className="prose prose-sm max-w-none text-foreground sm:prose-base prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-foreground prose-p:leading-relaxed prose-a:font-medium prose-a:text-primary prose-a:underline-offset-2 prose-blockquote:border-l-primary prose-blockquote:text-muted-foreground prose-img:rounded-xl prose-img:shadow-xs">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt ?? 'Hình ảnh câu chuyện OCOP'}
              loading="lazy"
              decoding="async"
              className="w-full rounded-xl object-cover shadow-xs"
            />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-2"
            >
              {children}
            </a>
          ),
        }}
      >
        {markdown}
      </Markdown>
    </div>
  )
}

