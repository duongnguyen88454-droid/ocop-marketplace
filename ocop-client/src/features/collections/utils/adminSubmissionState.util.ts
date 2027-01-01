import type {
  AdminSubmissionProductItem,
  AdminSubmissionStatusTab,
} from '../types/collection.types'

// Đếm số lượng sản phẩm theo từng trạng thái kiểm duyệt (PENDING, APPROVED, REJECTED, WITHDRAWN)
export function computeSubmissionStatusCounts(
  submissions: AdminSubmissionProductItem[],
): Record<AdminSubmissionStatusTab, number> {
  const counts: Record<AdminSubmissionStatusTab, number> = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  }
  for (const item of submissions) {
    counts[item.status] += 1
  }
  return counts
}

// Lọc sản phẩm đăng ký theo tab trạng thái và từ khóa (tên sản phẩm hoặc tên HTX)
export function filterAdminSubmissions(
  submissions: AdminSubmissionProductItem[],
  statusTab: AdminSubmissionStatusTab,
  searchKeyword: string,
): AdminSubmissionProductItem[] {
  const keyword = searchKeyword.trim().toLowerCase()
  const filtered = submissions.filter((item) => {
    if (item.status !== statusTab) return false
    if (!keyword) return true
    return (
      item.productName.toLowerCase().includes(keyword) ||
      item.cooperativeName.toLowerCase().includes(keyword)
    )
  })

  if (statusTab === 'APPROVED') {
    return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder)
  }
  return filtered
}

// Đánh lại thứ tự sortOrder liên tục (0, 1, 2...) cho các sản phẩm còn lại ở trạng thái APPROVED
export function reindexApprovedSubmissions(
  submissions: AdminSubmissionProductItem[],
  orderedIds?: string[],
): AdminSubmissionProductItem[] {
  const rankMap = new Map<string, number>()

  if (orderedIds) {
    orderedIds.forEach((id, index) => rankMap.set(id, index))
  } else {
    const sorted = submissions
      .filter((item) => item.status === 'APPROVED')
      .sort((a, b) => a.sortOrder - b.sortOrder)
    sorted.forEach((item, index) => rankMap.set(item.productId, index))
  }

  return submissions.map((item) =>
    item.status === 'APPROVED'
      ? { ...item, sortOrder: rankMap.get(item.productId) ?? item.sortOrder }
      : item,
  )
}

