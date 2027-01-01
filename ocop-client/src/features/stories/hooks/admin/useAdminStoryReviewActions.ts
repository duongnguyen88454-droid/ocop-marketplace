import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { getApiErrorMessage } from '@/utils/apiError'

import { reviewStory, updateStory } from '../../api/storiesApi'
import {
  MAX_STORY_IMAGES,
  type ManageStoryItem,
  type StoryReviewAction,
} from '../../types/story.types'

interface UseAdminStoryReviewActionsParams {
  story: ManageStoryItem | null
  title: string
  coverImage: string
  content: string
  slug: string
  seoTitle: string
  seoDescription: string
  rejectReason: string
  imageCount: number
  canEditSlug: boolean
}

// Hook gom các thao tác kiểm duyệt (Duyệt, Từ chối, Ẩn, Bỏ ẩn) cho trang biên tập Câu chuyện HTX của Admin
export function useAdminStoryReviewActions({
  story,
  title,
  coverImage,
  content,
  slug,
  seoTitle,
  seoDescription,
  rejectReason,
  imageCount,
  canEditSlug,
}: UseAdminStoryReviewActionsParams) {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submitReviewAction = useCallback(
    async (action: StoryReviewAction) => {
      if (!story) return

      const trimmedTitle = title.trim()
      if (action === 'APPROVE' && trimmedTitle.length < 5) {
        toast.error('Tiêu đề câu chuyện cần tối thiểu 5 ký tự')
        return
      }
      if (action === 'APPROVE' && imageCount > MAX_STORY_IMAGES) {
        toast.error(
          `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh`,
        )
        return
      }
      if (action === 'REJECT' && !rejectReason.trim()) {
        toast.error('Vui lòng nhập lý do yêu cầu chỉnh sửa trước khi từ chối')
        return
      }

      setIsSubmitting(true)
      try {
        if (action === 'APPROVE') {
          await updateStory(story.id, {
            title: trimmedTitle,
            coverImage: coverImage || null,
            content,
          })
        }
        await reviewStory(story.id, {
          action,
          slug: canEditSlug ? slug.trim() : undefined,
          seoTitle: seoTitle.trim() || undefined,
          seoDescription: seoDescription.trim() || undefined,
          rejectReason: action === 'REJECT' ? rejectReason.trim() : undefined,
        })

        const msg =
          action === 'APPROVE'
            ? 'Đã lưu chỉnh sửa, phê duyệt và xuất bản câu chuyện'
            : action === 'REJECT'
              ? 'Đã gửi yêu cầu chỉnh sửa về HTX'
              : 'Đã ẩn câu chuyện'
        toast.success(msg)
        void navigate('/admin/stories')
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể xử lý yêu cầu kiểm duyệt'),
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [
      canEditSlug,
      content,
      coverImage,
      imageCount,
      navigate,
      rejectReason,
      seoDescription,
      seoTitle,
      slug,
      story,
      title,
    ],
  )

  const unarchive = useCallback(async () => {
    if (!story) return
    setIsSubmitting(true)
    try {
      await reviewStory(story.id, {
        action: 'APPROVE',
        slug: canEditSlug ? slug.trim() : undefined,
        seoTitle: seoTitle.trim() || undefined,
        seoDescription: seoDescription.trim() || undefined,
      })
      toast.success('Đã bỏ ẩn và hiển thị lại câu chuyện')
      void navigate('/admin/stories')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể bỏ ẩn câu chuyện'))
    } finally {
      setIsSubmitting(false)
    }
  }, [canEditSlug, navigate, seoDescription, seoTitle, slug, story])

  return {
    isSubmitting,
    approve: () => void submitReviewAction('APPROVE'),
    reject: () => void submitReviewAction('REJECT'),
    archive: () => void submitReviewAction('ARCHIVE'),
    unarchive: () => void unarchive(),
  }
}

