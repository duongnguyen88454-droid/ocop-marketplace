import type {
  AdminCollectionItem,
  AdminCollectionsStats,
  AdminCollectionTabFilter,
  CollectionComputedStatus,
} from '../types/collection.types'

// Tính trạng thái vòng đời 7 giai đoạn cho bộ sưu tập sau khi bật/tắt hoặc mở chiến dịch từ Nháp
export function resolveCollectionLifecycleStatus(
  item: AdminCollectionItem,
  nextIsActive: boolean,
  nextPublishedAt: string | null,
): CollectionComputedStatus {
  if (!nextIsActive) {
    return nextPublishedAt ? 'DISABLED' : 'DRAFT'
  }
  const now = Date.now()
  const regStart = new Date(item.registrationStart).getTime()
  const regDeadline = new Date(item.registrationDeadline).getTime()
  const start = new Date(item.startDate).getTime()
  const end = new Date(item.endDate).getTime()

  if (now >= end) return 'ENDED'
  if (now >= start) return 'LIVE'
  if (now < regStart) return 'UPCOMING'
  if (now <= regDeadline) return 'OPEN'
  return 'SCHEDULED'
}

// Tính nhanh 6 chỉ số thống kê dùng chung cho Marketing Hub và trang Danh sách Bộ sưu tập
export function computeAdminCollectionsStats(
  items: AdminCollectionItem[],
): AdminCollectionsStats {
  let draft = 0
  let open = 0
  let scheduled = 0
  let live = 0
  let pendingProducts = 0

  for (const item of items) {
    if (item.computedStatus === 'DRAFT') draft += 1
    if (item.computedStatus === 'OPEN') open += 1
    if (item.computedStatus === 'SCHEDULED') scheduled += 1
    if (item.computedStatus === 'LIVE') live += 1
    pendingProducts += item.pendingCount
  }

  return {
    total: items.length,
    draft,
    open,
    scheduled,
    live,
    pendingProducts,
  }
}

// Lọc danh sách Bộ sưu tập theo tab trạng thái (ACTIVE loại trừ ENDED) và từ khóa tìm kiếm
export function filterAdminCollections(
  items: AdminCollectionItem[],
  tabFilter: AdminCollectionTabFilter,
  searchKeyword: string,
): AdminCollectionItem[] {
  const normalizedKeyword = searchKeyword.trim().toLowerCase()
  return items.filter((item) => {
    if (tabFilter === 'ACTIVE') {
      if (item.computedStatus === 'ENDED') return false
    } else if (item.computedStatus !== tabFilter) {
      return false
    }
    if (!normalizedKeyword) return true
    return (
      item.title.toLowerCase().includes(normalizedKeyword) ||
      item.seasonTag.toLowerCase().includes(normalizedKeyword) ||
      item.slug.toLowerCase().includes(normalizedKeyword)
    )
  })
}

