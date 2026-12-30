import { lazy, Suspense } from 'react'
import { AlertCircleIcon, ClockIcon } from 'lucide-react'

import { CollapsibleSection } from '@/components/ui/collapsible-section'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'

import {
  MAX_STORY_IMAGES,
  type StorySelectableProduct,
  type StoryStatus,
} from '../../../types/story.types'
import { StoryProductSelector } from './StoryProductSelector'

const LazyMarkdownEditor = lazy(() =>
  import('../../shared/editor/StoryMarkdownEditor').then((m) => ({
    default: m.StoryMarkdownEditor,
  })),
)

interface StoryEditorFormPaneProps {
  editorKey: string
  status: StoryStatus
  title: string
  coverImage: string
  initialContent?: string
  rejectReason?: string | null
  hasPendingEdit?: boolean
  imageCount: number
  availableProducts: StorySelectableProduct[]
  selectedProductIds: string[]
  isLoadingProducts: boolean
  onTitleChange: (value: string) => void
  onCoverImageChange: (url: string) => void
  onContentChange: (markdown: string) => void
  onToggleProduct: (productId: string) => void
}

// Khung form soạn thảo câu chuyện (tiêu đề, ảnh bìa, Markdown Editor kiểu Word, chọn sản phẩm gắn kèm) dùng chung Desktop/Mobile
export function StoryEditorFormPane({
  editorKey,
  status,
  title,
  coverImage,
  initialContent,
  rejectReason,
  imageCount,
  availableProducts,
  selectedProductIds,
  isLoadingProducts,
  onTitleChange,
  onCoverImageChange,
  onContentChange,
  onToggleProduct,
}: StoryEditorFormPaneProps) {
  return (
    <div className="h-full space-y-5 overflow-y-auto bg-card p-5">
      {rejectReason && (
        <div className="flex items-start gap-2.5 rounded-xl bg-destructive/10 px-4 py-3 text-xs text-destructive">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Góp ý yêu cầu chỉnh sửa từ Admin:</p>
            <p className="mt-0.5 leading-relaxed">{rejectReason}</p>
          </div>
        </div>
      )}

      {status === 'PENDING' && (
        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/12 px-4 py-3 text-xs text-amber-800">
          <ClockIcon className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            Bài viết đang trong hàng đợi Admin kiểm duyệt nên tạm thời không được chỉnh sửa
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="story-title" className="text-xs font-semibold">
          Tiêu đề câu chuyện
        </Label>
        <Input
          id="story-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Nhập tiêu đề câu chuyện của bạn"
          className="h-11 rounded-xl text-base font-semibold"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="story-cover" className="text-xs font-semibold">
          Ảnh bìa câu chuyện
        </Label>
        <Base64ImageUpload
          id="story-cover"
          folder="stories"
          value={coverImage}
          onChange={onCoverImageChange}
          placeholder="Tải ảnh bìa lên Cloudinary (PNG/JPG/WEBP ≤ 5MB)"
          previewAlt={title || 'Ảnh bìa câu chuyện'}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">
            Nội dung câu chuyện (chọn kiểu chữ, chèn ảnh trực tiếp trên thanh
            công cụ)
          </Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {imageCount}/{MAX_STORY_IMAGES} ảnh trong bài
          </span>
        </div>

        <Suspense
          fallback={
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-2.5 rounded-xl border border-border/70 bg-card p-4">
              <Spinner className="size-6 text-primary" />
              <p className="text-xs text-muted-foreground">
                Đang tải trình soạn thảo...
              </p>
            </div>
          }
        >
          <LazyMarkdownEditor
            key={editorKey}
            initialMarkdown={initialContent}
            onChange={onContentChange}
          />
        </Suspense>
      </div>

      <div className="border-t border-border/70 pt-3">
        <CollapsibleSection
          title={`Sản phẩm OCOP gắn kèm (${selectedProductIds.length}/12)`}
          defaultOpen
        >
          <p className="mb-2.5 text-[11px] text-muted-foreground">
            Chỉ hiển thị sản phẩm đang mở bán và còn hạn chứng nhận OCOP.
          </p>
          <StoryProductSelector
            products={availableProducts}
            selectedIds={selectedProductIds}
            isLoading={isLoadingProducts}
            onToggle={onToggleProduct}
          />
        </CollapsibleSection>
      </div>
    </div>
  )
}

