import { CollapsibleSection } from '@/components/ui/collapsible-section'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import { AdminStoryRejectSection } from './AdminStoryRejectSection'

interface AdminStorySeoSectionProps {
  slug: string
  seoTitle: string
  seoDescription: string
  rejectReason: string
  canEditSlug: boolean
  onSlugChange: (value: string) => void
  onSeoTitleChange: (value: string) => void
  onSeoDescriptionChange: (value: string) => void
  onRejectReasonChange: (value: string) => void
}

// Khối tối ưu SEO & phản hồi kiểm duyệt (thu gọn/xổ xuống ở đầu khung biên tập Admin)
export function AdminStorySeoSection({
  slug,
  seoTitle,
  seoDescription,
  rejectReason,
  canEditSlug,
  onSlugChange,
  onSeoTitleChange,
  onSeoDescriptionChange,
  onRejectReasonChange,
}: AdminStorySeoSectionProps) {
  return (
    <div className="border-b border-border/60 pb-3">
      <CollapsibleSection
        title="Tối ưu SEO"
        defaultOpen
      >
        <div className="space-y-3.5 pt-1">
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

          <AdminStoryRejectSection
            rejectReason={rejectReason}
            onRejectReasonChange={onRejectReasonChange}
          />
        </div>
      </CollapsibleSection>
    </div>
  )
}

