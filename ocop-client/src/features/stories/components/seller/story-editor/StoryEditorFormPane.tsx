import { lazy, Suspense } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'

import {
  MAX_STORY_IMAGES,
  type StorySelectableProduct,
} from '../../../types/story.types'
import { StoryProductSelector } from './StoryProductSelector'

const LazyMarkdownEditor = lazy(() =>
  import('../../shared/editor/StoryMarkdownEditor').then((m) => ({
    default: m.StoryMarkdownEditor,
  })),
)

interface StoryEditorFormPaneProps {
  title: string
  coverImage: string
  initialContent?: string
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
  title,
  coverImage,
  initialContent,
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
      <div className="space-y-1.5">
        <Label htmlFor="story-title" className="text-xs font-semibold">
          Tiêu đề câu chuyện
        </Label>
        <Input
          id="story-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Ví dụ: Hành trình hạt Gạo Nàng Hoa 9 từ ruộng lúa Gò Công..."
          className="h-11 rounded-xl text-base font-semibold"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="story-cover" className="text-xs font-semibold">
          Ảnh bìa câu chuyện (tỷ lệ ngang 16:9 đẹp nhất)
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
            <div className="space-y-3 rounded-xl border border-border/70 p-4">
              <Skeleton className="h-9 w-full rounded-lg" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-36 w-full rounded-xl" />
            </div>
          }
        >
          <LazyMarkdownEditor
            initialMarkdown={initialContent}
            onChange={onContentChange}
          />
        </Suspense>
      </div>

      <div className="space-y-2 border-t border-border/70 pt-4">
        <div className="flex items-baseline justify-between">
          <Label className="text-xs font-semibold">
            Sản phẩm OCOP gắn kèm ({selectedProductIds.length}/12)
          </Label>
          <span className="text-[11px] text-muted-foreground">
            Hiển thị ngay cuối bài để khách bấm mua
          </span>
        </div>

        <StoryProductSelector
          products={availableProducts}
          selectedIds={selectedProductIds}
          isLoading={isLoadingProducts}
          onToggle={onToggleProduct}
        />
      </div>
    </div>
  )
}

