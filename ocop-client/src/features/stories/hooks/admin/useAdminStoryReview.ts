import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { getManageStoryById } from '../../api/storiesApi'
import type { ManageStoryItem } from '../../types/story.types'
import { useAdminStoryReviewActions } from './useAdminStoryReviewActions'
import { countMarkdownImages } from '../seller/useStoryEditor'

// Hook tải chi tiết câu chuyện HTX cho Admin biên tập & tối ưu SEO (tách action sang useAdminStoryReviewActions)
export function useAdminStoryReview(storyId?: string) {
  const [story, setStory] = useState<ManageStoryItem | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(storyId))

  const [title, setTitle] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [content, setContent] = useState('')
  const [slug, setSlug] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    if (!storyId) return
    let active = true

    void getManageStoryById(storyId)
      .then((found) => {
        if (!active) return
        const activeTitle = found.pendingPayload?.title ?? found.title
        const activeCover =
          found.pendingPayload?.coverImage ?? found.coverImage ?? ''
        const activeContent = found.pendingPayload?.content ?? found.content

        setStory(found)
        setTitle(activeTitle)
        setCoverImage(activeCover)
        setContent(activeContent)
        setSlug(found.slug)
        setSeoTitle(found.seoTitle ?? activeTitle)
        setSeoDescription(found.seoDescription ?? '')
        setRejectReason(found.rejectReason ?? '')
      })
      .catch((error: unknown) => {
        if (!active) return
        toast.error(
          getApiErrorMessage(error, 'Không thể tải nội dung câu chuyện'),
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [storyId])

  const imageCount = countMarkdownImages(content)
  const canEditSlug = Boolean(story && !story.publishedAt)

  const actions = useAdminStoryReviewActions({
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
  })

  return {
    story,
    isLoading,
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
    ...actions,
  }
}
