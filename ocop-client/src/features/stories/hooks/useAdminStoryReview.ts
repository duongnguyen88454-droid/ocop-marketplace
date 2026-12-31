import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'

import { MOCK_SELLER_STORIES } from '@/mocks'
import { getApiErrorMessage } from '@/utils/apiError'

import { getManageStoryById, reviewStory, updateStory } from '../api/storiesApi'
import {
  MAX_STORY_IMAGES,
  type ManageStoryItem,
  type StoryReviewAction,
} from '../types/story.types'
import { countMarkdownImages } from './useStoryEditor'

interface LoadedReviewStory {
  story: ManageStoryItem
  isMock: boolean
}

// Hook tải chi tiết câu chuyện HTX cho Admin biên tập, tối ưu SEO và phê duyệt
export function useAdminStoryReview(storyId?: string) {
  const navigate = useNavigate()

  const [loaded, setLoaded] = useState<LoadedReviewStory | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [title, setTitle] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [content, setContent] = useState('')
  const [slug, setSlug] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    if (!storyId) {
      setIsLoading(false)
      return
    }
    let active = true

    const hydrate = (item: ManageStoryItem, isMock: boolean) => {
      const activeTitle = item.pendingPayload?.title ?? item.title
      const activeCover = item.pendingPayload?.coverImage ?? item.coverImage ?? ''
      const activeContent = item.pendingPayload?.content ?? item.content

      setLoaded({ story: item, isMock })
      setTitle(activeTitle)
      setCoverImage(activeCover)
      setContent(activeContent)
      setSlug(item.slug)
      setSeoTitle(item.seoTitle ?? activeTitle)
      setSeoDescription(item.seoDescription ?? '')
      setRejectReason(item.rejectReason ?? '')
    }

    void getManageStoryById(storyId)
      .then((found) => {
        if (!active) return
        hydrate(found, false)
      })
      .catch(() => {
        if (!active) return
        const mockFound = MOCK_SELLER_STORIES.find((s) => s.id === storyId)
        if (mockFound) hydrate(mockFound, true)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [storyId])

  const imageCount = countMarkdownImages(content)
  const story = loaded?.story ?? null
  const canEditSlug = Boolean(story && !story.publishedAt)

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
        if (!loaded?.isMock) {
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
            rejectReason:
              action === 'REJECT' ? rejectReason.trim() : undefined,
          })
        }

        const msg =
          action === 'APPROVE'
            ? 'Đã lưu chỉnh sửa, phê duyệt và xuất bản câu chuyện'
            : action === 'REJECT'
              ? 'Đã gửi yêu cầu chỉnh sửa về HTX'
              : 'Đã ẩn câu chuyện'
        toast.success(msg)
        navigate('/admin/stories')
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
      loaded?.isMock,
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
      if (!loaded?.isMock) {
        await reviewStory(story.id, {
          action: 'APPROVE',
          slug: canEditSlug ? slug.trim() : undefined,
          seoTitle: seoTitle.trim() || undefined,
          seoDescription: seoDescription.trim() || undefined,
        })
      }
      toast.success('Đã bỏ ẩn và hiển thị lại câu chuyện')
      navigate('/admin/stories')
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể bỏ ẩn câu chuyện'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }, [canEditSlug, loaded?.isMock, navigate, seoDescription, seoTitle, slug, story])

  return {
    story,
    isLoading,
    isSubmitting,
    title,
    coverImage,
    content,
    slug,
    seoTitle,
    seoDescription,
    rejectReason,
    imageCount,
    canEditSlug,
    setTitle,
    setCoverImage,
    setContent,
    setSlug,
    setSeoTitle,
    setSeoDescription,
    setRejectReason,
    approve: () => void submitReviewAction('APPROVE'),
    reject: () => void submitReviewAction('REJECT'),
    archive: () => void submitReviewAction('ARCHIVE'),
    unarchive: () => void unarchive(),
  }
}

