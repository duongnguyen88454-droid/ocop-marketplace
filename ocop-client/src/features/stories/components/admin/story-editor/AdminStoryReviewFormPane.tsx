import { AdminStoryContentSection } from './AdminStoryContentSection'
import { AdminStoryRejectSection } from './AdminStoryRejectSection'
import { AdminStorySeoSection } from './AdminStorySeoSection'

interface AdminStoryReviewFormPaneProps {
  editorKey: string
  title: string
  coverImage: string
  initialContent: string
  slug: string
  seoTitle: string
  seoDescription: string
  rejectReason: string
  imageCount: number
  canEditSlug: boolean
  onTitleChange: (value: string) => void
  onCoverImageChange: (url: string) => void
  onContentChange: (markdown: string) => void
  onSlugChange: (value: string) => void
  onSeoTitleChange: (value: string) => void
  onSeoDescriptionChange: (value: string) => void
  onRejectReasonChange: (value: string) => void
}

// Khung biên tập bên trái của Admin: ghép 3 phần độc lập (Nội dung, SEO, Lý do trả bài)
export function AdminStoryReviewFormPane({
  editorKey,
  title,
  coverImage,
  initialContent,
  slug,
  seoTitle,
  seoDescription,
  rejectReason,
  imageCount,
  canEditSlug,
  onTitleChange,
  onCoverImageChange,
  onContentChange,
  onSlugChange,
  onSeoTitleChange,
  onSeoDescriptionChange,
  onRejectReasonChange,
}: AdminStoryReviewFormPaneProps) {
  return (
    <div className="h-full space-y-5 overflow-y-auto bg-card p-5">
      <AdminStoryContentSection
        editorKey={editorKey}
        title={title}
        coverImage={coverImage}
        initialContent={initialContent}
        imageCount={imageCount}
        onTitleChange={onTitleChange}
        onCoverImageChange={onCoverImageChange}
        onContentChange={onContentChange}
      />

      <AdminStorySeoSection
        slug={slug}
        seoTitle={seoTitle}
        seoDescription={seoDescription}
        canEditSlug={canEditSlug}
        onSlugChange={onSlugChange}
        onSeoTitleChange={onSeoTitleChange}
        onSeoDescriptionChange={onSeoDescriptionChange}
      />

      <AdminStoryRejectSection
        rejectReason={rejectReason}
        onRejectReasonChange={onRejectReasonChange}
      />
    </div>
  )
}
