import { useEffect, useState } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Spinner } from '@/components/ui/spinner'
import { useIsMobileDevice } from '@/hooks'

import { useAdminStoryReview } from '../../../hooks/useAdminStoryReview'
import { StoryEditorDesktop } from '../../shared/editor/StoryEditorDesktop'
import { StoryEditorMobile } from '../../shared/editor/StoryEditorMobile'
import { StoryLivePreview } from '../../shared/editor/StoryLivePreview'
import { AdminStoryReviewFormPane } from './AdminStoryReviewFormPane'
import { AdminStoryReviewTopBar } from './AdminStoryReviewTopBar'

// Khối điều phối trang Biên tập & Kiểm duyệt Câu chuyện HTX toàn trang của Admin (/admin/stories/:storyId/edit)
export function AdminStoryReviewContainer() {
  const { storyId } = useParams<{ storyId: string }>()
  const isMobile = useIsMobileDevice()
  const [showPreview, setShowPreview] = useState(true)
  const review = useAdminStoryReview(storyId)

  // Tải ngầm chunk Markdown Editor (1.4MB) song song ngay khi gọi API để loại bỏ độ trễ nối tiếp
  useEffect(() => {
    void import('../../shared/editor/StoryMarkdownEditor')
  }, [])

  if (review.isLoading) {
    return (
      <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-3 bg-card p-6">
        <Spinner className="size-7 text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải nội dung câu chuyện...
        </p>
      </div>
    )
  }

  if (!review.story) {
    return (
      <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h1 className="text-lg font-bold text-foreground">
          Không tìm thấy câu chuyện
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bài viết có thể đã bị xóa hoặc mã bài viết không hợp lệ.
        </p>
        <Link
          to="/admin/stories"
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách câu chuyện</span>
        </Link>
      </div>
    )
  }

  const cooperativeName = review.story.cooperativeName ?? 'Sàn OCOP'
  const initialContent =
    review.story.pendingPayload?.content ?? review.story.content

  const editorPane = (
    <AdminStoryReviewFormPane
      editorKey={review.story.id}
      title={review.title}
      coverImage={review.coverImage}
      initialContent={initialContent}
      slug={review.slug}
      seoTitle={review.seoTitle}
      seoDescription={review.seoDescription}
      rejectReason={review.rejectReason}
      imageCount={review.imageCount}
      canEditSlug={review.canEditSlug}
      onTitleChange={review.setTitle}
      onCoverImageChange={review.setCoverImage}
      onContentChange={review.setContent}
      onSlugChange={review.setSlug}
      onSeoTitleChange={review.setSeoTitle}
      onSeoDescriptionChange={review.setSeoDescription}
      onRejectReasonChange={review.setRejectReason}
    />
  )

  const previewPane = (
    <StoryLivePreview
      title={review.title}
      coverImage={review.coverImage}
      content={review.content}
      cooperativeName={cooperativeName}
      provinceCode={review.story.provinceCode}
      selectedProducts={[]}
    />
  )

  return (
    <div className="flex min-h-full flex-1 flex-col bg-card lg:h-screen lg:overflow-hidden">
      <AdminStoryReviewTopBar
        status={review.story.status}
        cooperativeName={cooperativeName}
        hasPendingEdit={review.story.hasPendingEdit}
        imageCount={review.imageCount}
        showPreview={showPreview}
        isSubmitting={review.isSubmitting}
        onTogglePreview={() => setShowPreview((prev) => !prev)}
        onApprove={review.approve}
        onReject={review.reject}
        onArchive={review.archive}
        onUnarchive={review.unarchive}
      />

      {isMobile ? (
        <StoryEditorMobile editorPane={editorPane} previewPane={previewPane} />
      ) : (
        <StoryEditorDesktop
          showPreview={showPreview}
          editorPane={editorPane}
          previewPane={previewPane}
        />
      )}
    </div>
  )
}

