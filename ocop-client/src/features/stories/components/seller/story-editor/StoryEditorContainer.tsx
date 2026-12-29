import { useParams } from 'react-router'

import { useStoryEditor } from '../../../hooks/useStoryEditor'
import { StoryEditorWorkspace } from './StoryEditorWorkspace'

// Khối điều phối trang soạn thảo / chỉnh sửa Câu chuyện HTX
export function StoryEditorContainer() {
  const { storyId } = useParams<{ storyId?: string }>()
  const editor = useStoryEditor(storyId)

  return (
    <StoryEditorWorkspace
      status={editor.status}
      title={editor.title}
      coverImage={editor.coverImage}
      content={editor.content}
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

