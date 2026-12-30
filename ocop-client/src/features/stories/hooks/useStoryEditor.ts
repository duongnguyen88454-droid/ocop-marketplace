import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'
import { getHtxProducts } from '@/features/products/api/htxProductsApi'
import { getApiErrorMessage } from '@/utils/apiError'

import {
  createStory,
  getManageStoryById,
  updateStory,
} from '../api/storiesApi'
import {
  MAX_STORY_IMAGES,
  type StorySelectableProduct,
  type StoryStatus,
} from '../types/story.types'

export function countMarkdownImages(markdown: string): number {
  const matches = markdown.match(/!\[[^\]]*\]\([^)]+\)/g)
  return matches ? matches.length : 0
}

// Hook quản lý trạng thái trang tạo mới & chỉnh sửa Câu chuyện HTX (Markdown)
export function useStoryEditor(storyId?: string) {
  const navigate = useNavigate()
  const user = useAppSelector(selectCurrentUser)

  const [isLoadingStory, setIsLoadingStory] = useState(Boolean(storyId))
  const [loadError, setLoadError] = useState<string | null>(null)

  const [status, setStatus] = useState<StoryStatus>('DRAFT')
  const [title, setTitle] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [initialContent, setInitialContent] = useState('')
  const [content, setContent] = useState('')
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [rejectReason, setRejectReason] = useState<string | null>(null)
  const [hasPendingEdit, setHasPendingEdit] = useState(false)
  const [provinceCode, setProvinceCode] = useState<string | null>(null)

  const [availableProducts, setAvailableProducts] = useState<
    StorySelectableProduct[]
  >([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Nạp dữ liệu bài viết cũ khi mở ở chế độ Chỉnh sửa (/seller/stories/:storyId/edit)
  useEffect(() => {
    if (!storyId) {
      setIsLoadingStory(false)
      setLoadError(null)
      return
    }

    let active = true
    setIsLoadingStory(true)
    setLoadError(null)

    void getManageStoryById(storyId)
      .then((story) => {
        if (!active) return
        // Nếu bài PUBLISHED đang có bản sửa chờ duyệt -> nạp bản sửa để HTX chỉnh tiếp
        const activeTitle = story.pendingPayload?.title ?? story.title
        const activeCover =
          story.pendingPayload?.coverImage ?? story.coverImage ?? ''
        const activeContent = story.pendingPayload?.content ?? story.content
        const activeProducts =
          story.pendingPayload?.productIds ?? story.productIds

        setStatus(story.status)
        setTitle(activeTitle)
        setCoverImage(activeCover)
        setInitialContent(activeContent)
        setContent(activeContent)
        setSelectedProductIds(activeProducts)
        setRejectReason(story.rejectReason)
        setHasPendingEdit(story.hasPendingEdit)
        setProvinceCode(story.provinceCode)
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoadError(
          getApiErrorMessage(error, 'Không thể tải nội dung câu chuyện để sửa'),
        )
      })
      .finally(() => {
        if (active) setIsLoadingStory(false)
      })

    return () => {
      active = false
    }
  }, [storyId])

  useEffect(() => {
    let active = true
    void getHtxProducts({
      page: 1,
      limit: 50,
      isActive: true,
      certificateStatus: 'APPROVED',
    })
      .then((res) => {
        if (!active) return
        setAvailableProducts(
          res.items.map((p) => ({
            id: p.id,
            name: p.name,
            thumbnailUrl: p.thumbnailUrl ?? null,
            minUnitPrice:
              p.tiers.length > 0
                ? Math.min(...p.tiers.map((tier) => tier.unitPrice))
                : 0,
            ocopStar: p.ocopStar ?? 3,
          })),
        )
      })
      .catch(() => {
        if (active) setAvailableProducts([])
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false)
      })

    return () => {
      active = false
    }
  }, [])

  const toggleProduct = useCallback((productId: string) => {
    setSelectedProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId)
      }
      if (prev.length >= 12) {
        toast.error('Mỗi bài viết chỉ gắn tối đa 12 sản phẩm')
        return prev
      }
      return [...prev, productId]
    })
  }, [])

  const imageCount = countMarkdownImages(content)

  const submitStory = useCallback(
    async (submitForReview: boolean) => {
      const trimmedTitle = title.trim()
      if (trimmedTitle.length < 5) {
        toast.error('Vui lòng nhập tiêu đề câu chuyện tối thiểu 5 ký tự')
        return
      }
      if (imageCount > MAX_STORY_IMAGES) {
        toast.error(
          `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh`,
        )
        return
      }

      setIsSaving(true)
      try {
        if (storyId) {
          await updateStory(storyId, {
            title: trimmedTitle,
            coverImage: coverImage || null,
            content,
            productIds: selectedProductIds,
            submitForReview,
          })
        } else {
          await createStory({
            title: trimmedTitle,
            coverImage: coverImage || null,
            content,
            productIds: selectedProductIds,
            submitForReview,
          })
        }
        toast.success(
          submitForReview
            ? 'Đã gửi câu chuyện chờ Admin phê duyệt'
            : 'Đã lưu bản nháp câu chuyện',
        )
        navigate('/seller/stories')
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể lưu câu chuyện, vui lòng thử lại'),
        )
      } finally {
        setIsSaving(false)
      }
    },
    [
      content,
      coverImage,
      imageCount,
      navigate,
      selectedProductIds,
      storyId,
      title,
    ],
  )

  return {
    isLoadingStory,
    loadError,
    status,
    title,
    coverImage,
    initialContent,
    content,
    rejectReason,
    hasPendingEdit,
    provinceCode,
    imageCount,
    cooperativeName: user?.fullName || 'Hợp tác xã OCOP',
    availableProducts,
    selectedProductIds,
    isLoadingProducts,
    isSaving,
    setTitle,
    setCoverImage,
    setContent,
    toggleProduct,
    saveDraft: () => void submitStory(false),
    submitReview: () => void submitStory(true),
  }
}
