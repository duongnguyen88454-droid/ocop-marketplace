import '@puckeditor/core/no-external.css'

import { useCallback, useMemo, useState } from 'react'
import { Puck, Render } from '@puckeditor/core'

import type {
  AdminCollectionItem,
  AdminSubmissionProductItem,
} from '../../../../types/collection.types'
import type { CollectionPageBuilderData } from '../../../../types/collectionPageBuilder.types'
import { buildCollectionPuckConfig } from '../../../shared/page-builder/buildCollectionPuckConfig'
import { buildBuilderMetadata } from '../../../shared/page-builder/pageBuilderDefaultLayout.util'
import { collectSpotlightProductIds } from '../../../shared/page-builder/pageBuilderProductSync.util'
import {
  PUCK_VI_DICTIONARY,
  PUCK_VIEWPORTS,
} from '../../../shared/page-builder/puckViDictionary'

interface AdminCollectionPageBuilderTabProps {
  collection: AdminCollectionItem
  approvedProducts: AdminSubmissionProductItem[]
  layoutData: CollectionPageBuilderData
  layoutRevision: number
  isReadOnly: boolean
  onDraftChange: (data: CollectionPageBuilderData) => void
  onSave: (data: CollectionPageBuilderData) => void
}

// Tab 2: Trình thiết kế trang sự kiện & sắp xếp bằng Puck (@puckeditor/core), dùng no-external.css để không gọi CDN ngoài
export function AdminCollectionPageBuilderTab({
  collection,
  approvedProducts,
  layoutData,
  layoutRevision,
  isReadOnly,
  onDraftChange,
  onSave,
}: AdminCollectionPageBuilderTabProps) {
  const [spotlightIdsKey, setSpotlightIdsKey] = useState(() =>
    collectSpotlightProductIds(layoutData).join(','),
  )

  const config = useMemo(
    () => buildCollectionPuckConfig(collection, approvedProducts),
    [collection, approvedProducts],
  )

  // Chỉ tạo lại metadata khi danh sách SP đã duyệt hoặc danh sách ID trong khối Tiêu điểm thực sự đổi
  const metadata = useMemo(() => {
    const spotlightIds = spotlightIdsKey ? spotlightIdsKey.split(',') : []
    return buildBuilderMetadata(collection, approvedProducts, spotlightIds)
  }, [approvedProducts, collection, spotlightIdsKey])

  const handlePuckChange = useCallback(
    (nextData: CollectionPageBuilderData) => {
      onDraftChange(nextData)
      const nextKey = collectSpotlightProductIds(nextData).join(',')
      setSpotlightIdsKey((prev) => (prev === nextKey ? prev : nextKey))
    },
    [onDraftChange],
  )

  if (isReadOnly) {
    return (
      <div className="flex flex-1 flex-col">
        <div className="border-b border-border/70 bg-muted/40 px-5 py-2.5 text-xs text-muted-foreground">
          Chiến dịch đã kết thúc — đang hiển thị chế độ chỉ xem bố cục cuối cùng.
        </div>
        <div className="flex-1 overflow-y-auto bg-background">
          <Render config={config} data={layoutData} metadata={metadata} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-hidden">
      <Puck
        key={`${collection.id}-${layoutRevision}`}
        config={config}
        data={layoutData}
        metadata={metadata as unknown as Record<string, unknown>}
        dictionary={PUCK_VI_DICTIONARY}
        viewports={PUCK_VIEWPORTS}
        iframe={{ enabled: false }}
        height="calc(100vh - 150px)"
        headerTitle={collection.title}
        headerPath={`/collections/${collection.slug}`}
        onChange={handlePuckChange}
        onPublish={onSave}
      />
    </div>
  )
}
