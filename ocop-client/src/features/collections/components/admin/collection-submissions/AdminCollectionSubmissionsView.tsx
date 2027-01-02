import { lazy, Suspense, useCallback, useState } from 'react'
import { useParams } from 'react-router'

import { Skeleton } from '@/components/ui/skeleton'

import { useAdminCollectionSubmissions } from '../../../hooks/admin/useAdminCollectionSubmissions'
import type {
  AdminCollectionWorkspaceTab,
  AdminSubmissionProductItem,
} from '../../../types/collection.types'
import {
  AdminCollectionSubmissionsNotFound,
  AdminCollectionSubmissionsSkeleton,
} from './workspace/AdminCollectionSubmissionsSkeleton'
import { AdminCollectionWorkspaceHeader } from './workspace/AdminCollectionWorkspaceHeader'
import { AdminRejectSubmissionDialog } from './dialogs/AdminRejectSubmissionDialog'
import { AdminSubmissionPreviewDialog } from './dialogs/AdminSubmissionPreviewDialog'
import { AdminSubmissionFilterBar } from './moderation/AdminSubmissionFilterBar'
import { AdminSubmissionList } from './moderation/AdminSubmissionList'

// Tách riêng chunk Puck Editor để không tải vào bundle chính khi chỉ mở Tab Kiểm duyệt
const LazyAdminCollectionPageBuilderTab = lazy(() =>
  import('./builder/AdminCollectionPageBuilderTab').then((m) => ({
    default: m.AdminCollectionPageBuilderTab,
  })),
)

// Khối điều phối trang Kiểm duyệt SP & Thiết kế trang sự kiện (/admin/marketing/collections/:collectionId/submissions)
export function AdminCollectionSubmissionsView() {
  const { collectionId = '' } = useParams<{ collectionId: string }>()
  const [rejectTarget, setRejectTarget] =
    useState<AdminSubmissionProductItem | null>(null)
  const [previewTarget, setPreviewTarget] =
    useState<AdminSubmissionProductItem | null>(null)
  const [hasOpenedBuilder, setHasOpenedBuilder] = useState(false)

  const state = useAdminCollectionSubmissions(collectionId)

  const handleWorkspaceTabChange = useCallback(
    (tab: AdminCollectionWorkspaceTab) => {
      if (tab === 'BUILDER') {
        setHasOpenedBuilder(true)
      }
      state.setWorkspaceTab(tab)
    },
    [state],
  )

  if (state.isLoading) return <AdminCollectionSubmissionsSkeleton />
  if (!state.collection) return <AdminCollectionSubmissionsNotFound />

  const isModerationTab = state.workspaceTab === 'MODERATION'

  return (
    <div className="flex min-h-full flex-1 flex-col bg-card">
      <AdminCollectionWorkspaceHeader
        collection={state.collection}
        workspaceTab={state.workspaceTab}
        pendingCount={state.statusCounts.PENDING}
        approvedCount={state.statusCounts.APPROVED}
        onWorkspaceTabChange={handleWorkspaceTabChange}
      />

      <section
        className={
          isModerationTab ? 'flex flex-1 flex-col px-5 pt-3 pb-6' : 'hidden'
        }
      >
        {state.isReadOnly && (
          <p className="mb-3 text-xs text-muted-foreground">
            Bộ sưu tập đã kết thúc nên các thao tác kiểm duyệt được khóa ở chế
            độ chỉ xem.
          </p>
        )}

        <AdminSubmissionFilterBar
          statusTab={state.statusTab}
          statusCounts={state.statusCounts}
          searchKeyword={state.searchKeyword}
          onStatusTabChange={state.setStatusTab}
          onSearchChange={state.setSearchKeyword}
        />

        <AdminSubmissionList
          items={state.visibleSubmissions}
          statusTab={state.statusTab}
          hasSearchKeyword={state.searchKeyword.trim().length > 0}
          isReadOnly={state.isReadOnly}
          onPreview={setPreviewTarget}
          onRequestReject={setRejectTarget}
        />
      </section>

      {hasOpenedBuilder && state.layoutData && (
        <div className={isModerationTab ? 'hidden' : 'flex flex-1 flex-col'}>
          <Suspense
            fallback={
              <div className="flex flex-1 flex-col gap-4 p-5">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-[520px] w-full rounded-xl" />
              </div>
            }
          >
            <LazyAdminCollectionPageBuilderTab
              key={`${state.collection.id}-${state.layoutRevision}`}
              collection={state.collection}
              approvedProducts={state.approvedProducts}
              layoutData={state.layoutData}
              layoutRevision={state.layoutRevision}
              isReadOnly={state.isReadOnly}
              onDraftChange={state.handleDraftChange}
              onSave={state.saveLayout}
            />
          </Suspense>
        </div>
      )}

      <AdminSubmissionPreviewDialog
        item={previewTarget}
        isReadOnly={state.isReadOnly}
        onClose={() => setPreviewTarget(null)}
        onApprove={state.approveProduct}
        onRequestReject={setRejectTarget}
      />

      <AdminRejectSubmissionDialog
        target={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={state.rejectProduct}
      />
    </div>
  )
}
