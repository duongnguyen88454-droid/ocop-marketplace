import { useState } from 'react'

import { useIsMobileDevice } from '@/hooks'

import type {
  StorySelectableProduct,
  StoryStatus,
} from '../../../types/story.types'
import { StoryEditorDesktop } from '../../shared/editor/StoryEditorDesktop'
import { StoryEditorMobile } from '../../shared/editor/StoryEditorMobile'
import { StoryLivePreview } from '../../shared/editor/StoryLivePreview'
import { StoryEditorFormPane } from './StoryEditorFormPane'
import { StoryEditorTopBar } from './StoryEditorTopBar'

interface StoryEditorWorkspaceProps {
  status: StoryStatus
  title: string
  coverImage: string
  content: string
  initialContent?: string
  imageCount: number
  cooperativeName: string
  provinceCode?: string | null
  availableProducts: StorySelectableProduct[]
  selectedProductIds: string[]
  isLoadingProducts: boolean
  isSaving: boolean
  onTitleChange: (value: string) => void
  onCoverImageChange: (url: string) => void
  onContentChange: (markdown: string) => void
  onToggleProduct: (productId: string) => void
  onSaveDraft: () => void
  onSubmitReview: () => void
}

// Khung làm việc soạn thảo Câu chuyện: tự chọn bố cục Desktop (chia đôi) hoặc Mobile (2 tab)
export function StoryEditorWorkspace({
  status,
  title,
  coverImage,
  content,
  initialContent,
  imageCount,
  cooperativeName,
  provinceCode,
  availableProducts,
  selectedProductIds,
  isLoadingProducts,
  isSaving,
  onTitleChange,
  onCoverImageChange,
  onContentChange,
  onToggleProduct,
  onSaveDraft,
  onSubmitReview,
}: StoryEditorWorkspaceProps) {
  const isMobile = useIsMobileDevice()
  const [showPreview, setShowPreview] = useState(true)

  const selectedProducts = availableProducts.filter((p) =>
    selectedProductIds.includes(p.id),
  )

  const editorPane = (
    <StoryEditorFormPane
      title={title}
      coverImage={coverImage}
      initialContent={initialContent}
      imageCount={imageCount}
      availableProducts={availableProducts}
      selectedProductIds={selectedProductIds}
      isLoadingProducts={isLoadingProducts}
      onTitleChange={onTitleChange}
      onCoverImageChange={onCoverImageChange}
      onContentChange={onContentChange}
      onToggleProduct={onToggleProduct}
    />
  )

  const previewPane = (
    <StoryLivePreview
      title={title}
      coverImage={coverImage}
      content={content}
      cooperativeName={cooperativeName}
      provinceCode={provinceCode}
      selectedProducts={selectedProducts}
    />
  )

  return (
    <div className="flex min-h-full flex-1 flex-col bg-card lg:h-screen lg:overflow-hidden">
      <StoryEditorTopBar
        status={status}
        imageCount={imageCount}
        showPreview={showPreview}
        isSaving={isSaving}
        onTogglePreview={() => setShowPreview((prev) => !prev)}
        onSaveDraft={onSaveDraft}
        onSubmitReview={onSubmitReview}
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
