import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface AdminStorySeoSectionProps {
  slug: string
  seoTitle: string
  seoDescription: string
  canEditSlug: boolean
  onSlugChange: (value: string) => void
  onSeoTitleChange: (value: string) => void
  onSeoDescriptionChange: (value: string) => void
}

// Khối tối ưu SEO (Slug, SEO Title, SEO Description) dành cho Admin trước khi xuất bản
export function AdminStorySeoSection({
  slug,
  seoTitle,
  seoDescription,
  canEditSlug,
  onSlugChange,
  onSeoTitleChange,
  onSeoDescriptionChange,
}: AdminStorySeoSectionProps) {
  return (
    <div className="space-y-3.5 border-t border-border/60 pt-4">
      <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
        Tối ưu SEO (Google &amp; Chia sẻ mạng xã hội)
      </h3>

      <div className="space-y-1">
        <Label htmlFor="admin-story-slug" className="text-xs font-semibold">
          Đường dẫn SEO (Slug)
        </Label>
        <Input
          id="admin-story-slug"
          value={slug}
          disabled={!canEditSlug}
          onChange={(e) => onSlugChange(e.target.value)}
          className="h-9 rounded-lg font-mono text-xs"
        />
        {!canEditSlug && (
          <p className="text-[11px] text-muted-foreground">
            Bài đã xuất bản được khóa slug để giữ nguyên thứ hạng tìm kiếm.
          </p>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="admin-story-seo-title"
            className="text-xs font-semibold"
          >
            SEO Title
          </Label>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {seoTitle.length}/60
          </span>
        </div>
        <Input
          id="admin-story-seo-title"
          value={seoTitle}
          onChange={(e) => onSeoTitleChange(e.target.value)}
          placeholder="Tiêu đề tối ưu hiển thị trên kết quả Google..."
          className="h-9 rounded-lg text-xs"
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="admin-story-seo-desc"
            className="text-xs font-semibold"
          >
            SEO Description
          </Label>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {seoDescription.length}/160
          </span>
        </div>
        <Textarea
          id="admin-story-seo-desc"
          value={seoDescription}
          onChange={(e) => onSeoDescriptionChange(e.target.value)}
          rows={3}
          placeholder="Mô tả ngắn hấp dẫn dưới tiêu đề Google..."
          className="rounded-lg text-xs"
        />
      </div>
    </div>
  )
}

