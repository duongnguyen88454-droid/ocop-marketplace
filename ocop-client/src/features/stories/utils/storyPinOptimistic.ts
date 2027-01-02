import type { ManageStoryItem } from '../types/story.types'

export const MAX_PIN_SLOTS = 3

export interface SellerStoriesStats {
  total: number
  published: number
  pending: number
  draft: number
  rejected: number
}

// Tính vị trí ghim trống nhỏ nhất (1 -> 2 -> 3) giống hệt logic BE
export function getNextOptimisticPinOrder(stories: ManageStoryItem[]): number {
  const used = new Set(
    stories
      .map((s) => s.pinOrder)
      .filter((order): order is number => order !== null),
  )
  for (let slot = 1; slot <= MAX_PIN_SLOTS; slot += 1) {
    if (!used.has(slot)) return slot
  }
  return 1
}

// Áp dụng đảo trạng thái ghim cục bộ (Optimistic) cho 1 bài viết và gỡ slot cũ nếu bị trùng
export function applyOptimisticPinToggle(
  stories: ManageStoryItem[],
  storyId: string,
): {
  nextStories: ManageStoryItem[]
  nextIsPinned: boolean
  nextPinOrder: number | null
} | null {
  const current = stories.find((item) => item.id === storyId)
  if (!current) return null

  const willUnpin = current.isPinned || current.pinOrder !== null
  const nextIsPinned = !willUnpin
  const nextPinOrder = willUnpin ? null : getNextOptimisticPinOrder(stories)

  const nextStories = stories.map((item) => {
    if (item.id === storyId) {
      return { ...item, isPinned: nextIsPinned, pinOrder: nextPinOrder }
    }
    if (nextIsPinned && nextPinOrder !== null && item.pinOrder === nextPinOrder) {
      return { ...item, isPinned: false, pinOrder: null }
    }
    return item
  })

  return { nextStories, nextIsPinned, nextPinOrder }
}

// Thống kê số lượng câu chuyện theo từng trạng thái cho thanh Header
export function computeSellerStoriesStats(
  stories: ManageStoryItem[],
): SellerStoriesStats {
  let published = 0
  let pending = 0
  let draft = 0
  let rejected = 0

  for (const story of stories) {
    if (story.status === 'PUBLISHED') published += 1
    else if (story.status === 'PENDING') pending += 1
    else if (story.status === 'DRAFT') draft += 1
    else if (story.status === 'REJECTED') rejected += 1
  }

  return {
    total: stories.length,
    published,
    pending,
    draft,
    rejected,
  }
}

