import { isValidSlug } from '@/utils/validation'

import { MAX_STORY_IMAGES, type StoryReviewAction } from '../types/story.types'

export interface SellerStoryValidationInput {
  title: string
  content: string
  imageCount: number
  submitForReview: boolean
}

export interface AdminStoryReviewValidationInput {
  action: StoryReviewAction
  title: string
  content: string
  imageCount: number
  canEditSlug: boolean
  slug: string
  seoTitle: string
  seoDescription: string
  rejectReason: string
}

// Kiểm tra hợp lệ câu chuyện HTX trước khi lưu nháp hoặc gửi duyệt
export function validateSellerStoryForm(
  input: SellerStoryValidationInput,
): string | null {
  const title = input.title.trim()
  const content = input.content.trim()

  if (title.length < 5 || title.length > 200) {
    return 'Tiêu đề câu chuyện cần từ 5 đến 200 ký tự.'
  }
  if (input.submitForReview && content.length < 20) {
    return 'Vui lòng nhập nội dung câu chuyện tối thiểu 20 ký tự trước khi gửi duyệt.'
  }
  if (input.imageCount > MAX_STORY_IMAGES) {
    return `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh.`
  }

  return null
}

// Kiểm tra hợp lệ thao tác kiểm duyệt câu chuyện HTX của Admin
export function validateAdminStoryReview(
  input: AdminStoryReviewValidationInput,
): string | null {
  if (input.action === 'APPROVE') {
    const title = input.title.trim()
    const content = input.content.trim()
    const slug = input.slug.trim()

    if (title.length < 5 || title.length > 200) {
      return 'Tiêu đề câu chuyện cần từ 5 đến 200 ký tự.'
    }
    if (!content) {
      return 'Nội dung câu chuyện không được để trống khi phê duyệt.'
    }
    if (input.imageCount > MAX_STORY_IMAGES) {
      return `Mỗi bài viết chỉ được chèn tối đa ${MAX_STORY_IMAGES} ảnh.`
    }
    if (input.canEditSlug) {
      if (!slug) {
        return 'Vui lòng nhập đường dẫn (slug) cho câu chuyện.'
      }
      if (!isValidSlug(slug) || slug.length > 160) {
        return 'Đường dẫn (slug) chỉ gồm chữ thường không dấu, số và dấu gạch ngang (VD: tra-shan-tuyet).'
      }
    }
    if (input.seoTitle.trim().length > 60) {
      return 'Tiêu đề SEO tối đa 60 ký tự.'
    }
    if (input.seoDescription.trim().length > 160) {
      return 'Mô tả SEO tối đa 160 ký tự.'
    }
  }

  if (input.action === 'REJECT') {
    const reason = input.rejectReason.trim()
    if (!reason) {
      return 'Vui lòng nhập lý do yêu cầu chỉnh sửa trước khi từ chối.'
    }
    if (reason.length < 5 || reason.length > 1000) {
      return 'Lý do yêu cầu chỉnh sửa cần từ 5 đến 1.000 ký tự.'
    }
  }

  return null
}
