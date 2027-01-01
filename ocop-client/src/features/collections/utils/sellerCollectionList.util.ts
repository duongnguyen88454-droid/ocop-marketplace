import type {
  HtxCollectionItem,
  SellerCollectionsStats,
  SellerCollectionTabFilter,
} from '../types/collection.types'

// Tổng hợp chỉ số thống kê nhanh cho trang Danh sách chiến dịch phía Seller
export function computeSellerCollectionsStats(
  collections: HtxCollectionItem[],
): SellerCollectionsStats {
  let open = 0
  let live = 0
  let myApproved = 0
  let myPending = 0

  for (const col of collections) {
    if (col.computedStatus === 'OPEN') open += 1
    if (col.computedStatus === 'LIVE') live += 1
    for (const sub of col.mySubmissions) {
      if (sub.status === 'APPROVED') myApproved += 1
      if (sub.status === 'PENDING') myPending += 1
    }
  }

  return { open, live, myApproved, myPending }
}

// Lọc danh sách chiến dịch theo tab trạng thái (ACTIVE ẩn ENDED) và từ khóa tìm kiếm
export function filterSellerCollections(
  collections: HtxCollectionItem[],
  tabFilter: SellerCollectionTabFilter,
  searchKeyword: string,
): HtxCollectionItem[] {
  const keyword = searchKeyword.trim().toLowerCase()
  return collections.filter((item) => {
    if (tabFilter === 'ACTIVE') {
      if (item.computedStatus === 'ENDED') return false
    } else if (item.computedStatus !== tabFilter) {
      return false
    }
    if (!keyword) return true
    return (
      item.title.toLowerCase().includes(keyword) ||
      item.seasonTag.toLowerCase().includes(keyword)
    )
  })
}

