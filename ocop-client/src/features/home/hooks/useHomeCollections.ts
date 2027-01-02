import { useEffect, useState } from 'react'

import { getPublicCollections } from '@/features/collections/api/collectionsApi'
import type { PublicCollectionSummary } from '@/features/collections/types/collection.types'

interface UseHomeCollectionsResult {
  liveCollections: PublicCollectionSummary[]
  isLoading: boolean
}

// Hook tải 1 lần duy nhất danh sách Bộ sưu tập mùa vụ đang LIVE cho toàn trang chủ
export function useHomeCollections(): UseHomeCollectionsResult {
  const [liveCollections, setLiveCollections] = useState<
    PublicCollectionSummary[]
  >([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    getPublicCollections()
      .then((items) => {
        if (!cancelled) {
          const sorted = [...items].sort((a, b) => a.priority - b.priority)
          setLiveCollections(sorted)
        }
      })
      .catch(() => {
        if (!cancelled) setLiveCollections([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { liveCollections, isLoading }
}

