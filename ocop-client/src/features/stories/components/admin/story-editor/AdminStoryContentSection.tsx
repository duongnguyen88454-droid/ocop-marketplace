import { lazy, Suspense } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'

import { MAX_STORY_IMAGES } from '../../../types/story.types'

const LazyMarkdownEditor = lazy(() =>
  import('../../shared/editor/StoryMarkdownEditor').then((m) => ({
    default: m.StoryMarkdownEditor,
  })),
)

interface AdminStoryContentSectionProps {
  editorKey: string
  title: string
  coverImage: string
  initialContent: string
  imageCount: number
  onTitleChange: (value: string) => void
  onCoverImageChange: (url: string) => void
  onContentChange: (markdown: string) => void
}

// Khối biên tập nội dung câu chuyện cho Admin: Tiêu đề, Ảnh bìa và Markdown Editor
export function AdminStoryContentSection({
  editorKey,
  title,
  coverImage,
  initialContent,
  imageCount,
  onTitleChange,
  onCoverImageChange,
  onContentChange,
}: AdminStoryContentSectionProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="admin-story-title" className="text-xs font-semibold">
          Tiêu đề câu chuyện
        </Label>
        <Input
          id="admin-story-title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          className="h-11 rounded-xl text-base font-semibold"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="admin-story-cover" className="text-xs font-semibold">
          Ảnh bìa câu chuyện (tỷ lệ ngang 16:9)
        </Label>
        <Base64ImageUpload
          id="admin-story-cover"
          folder="stories"
          value={coverImage}
          onChange={onCoverImageChange}
          placeholder="Thay đổi hoặc tải ảnh bìa lên Cloudinary"
          previewAlt={title || 'Ảnh bìa câu chuyện'}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">
            Nội dung câu chuyện (Admin có thể biên tập trực tiếp)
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
    </div>
  )
}

