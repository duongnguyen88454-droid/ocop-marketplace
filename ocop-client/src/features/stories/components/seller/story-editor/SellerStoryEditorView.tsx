import { useEffect } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Spinner } from '@/components/ui/spinner'

import { useStoryEditor } from '../../../hooks/seller/useStoryEditor'
import { StoryEditorWorkspace } from './StoryEditorWorkspace'

// Khối điều phối trang soạn thảo / chỉnh sửa Câu chuyện HTX
export function SellerStoryEditorView() {
  const { storyId } = useParams<{ storyId?: string }>()
  const editor = useStoryEditor(storyId)

  // Tải ngầm chunk Markdown Editor (1.4MB) song song ngay khi gọi API để loại bỏ độ trễ nối tiếp
  useEffect(() => {
    void import('../../shared/editor/StoryMarkdownEditor')
  }, [])

  if (editor.isLoadingStory) {
    return (
      <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-3 bg-card p-6">
        <Spinner className="size-7 text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải nội dung câu chuyện...
        </p>
      </div>
    )
  }

  if (editor.loadError) {
    return (
      <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h1 className="text-lg font-bold text-foreground">
          {editor.loadError}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vui lòng quay lại danh sách câu chuyện và thử lại.
        </p>
        <Link
          to="/seller/stories"
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách câu chuyện</span>
        </Link>
      </div>
    )
  }

  return (
    <StoryEditorWorkspace
      editorKey={storyId ?? 'new'}
      status={editor.status}
      title={editor.title}
      coverImage={editor.coverImage}
      initialContent={editor.initialContent}
      content={editor.content}
      rejectReason={editor.rejectReason}
      hasPendingEdit={editor.hasPendingEdit}
      provinceCode={editor.provinceCode}
      imageCount={editor.imageCount}
      cooperativeName={editor.cooperativeName}
      availableProducts={editor.availableProducts}
      selectedProductIds={editor.selectedProductIds}
      isLoadingProducts={editor.isLoadingProducts}
      isSaving={editor.isSaving}
      onTitleChange={editor.setTitle}
      onCoverImageChange={editor.setCoverImage}
      onContentChange={editor.setContent}
      onToggleProduct={editor.toggleProduct}
      onSaveDraft={editor.saveDraft}
      onSubmitReview={editor.submitReview}
    />
  )
}
