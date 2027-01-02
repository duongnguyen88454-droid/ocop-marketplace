import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type SetStateAction,
} from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import {
  getAdminCollectionDetail,
  getAdminCollectionSubmissions,
} from '../../api/collectionsApi'
import { buildDefaultCollectionLayout } from '../../components/shared/page-builder/pageBuilderDefaultLayout.util'
import type {
  AdminCollectionItem,
  AdminCollectionWorkspaceTab,
  AdminSubmissionProductItem,
  AdminSubmissionStatusTab,
} from '../../types/collection.types'
import type { CollectionPageBuilderData } from '../../types/collectionPageBuilder.types'
import {
  computeSubmissionStatusCounts,
  filterAdminSubmissions,
} from '../../utils/adminSubmissionState.util'
import { useAdminSubmissionActions } from './useAdminSubmissionActions'

// Hook tải dữ liệu thật và quản lý bộ lọc cho trang Kiểm duyệt SP & Thiết kế trang sự kiện
export function useAdminCollectionSubmissions(collectionId: string) {
  const [collection, setCollection] = useState<AdminCollectionItem | null>(null)
  const [submissions, setSubmissions] = useState<AdminSubmissionProductItem[]>(
    [],
  )
  const [layoutData, setLayoutData] =
    useState<CollectionPageBuilderData | null>(null)
  const latestDraftRef = useRef<CollectionPageBuilderData | null>(null)
  const [layoutRevision, setLayoutRevision] = useState(0)
  const [workspaceTab, setWorkspaceTab] =
    useState<AdminCollectionWorkspaceTab>('MODERATION')
  const [statusTab, setStatusTab] =
    useState<AdminSubmissionStatusTab>('PENDING')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isLoading, setIsLoading] = useState(() => Boolean(collectionId))

  useEffect(() => {
    if (!collectionId) return
    let cancelled = false

    const load = async () => {
      setIsLoading(true)
      try {
        const [detail, list] = await Promise.all([
          getAdminCollectionDetail(collectionId),
          getAdminCollectionSubmissions(collectionId),
        ])
        if (cancelled) return

        setCollection(detail)
        setSubmissions(list)

        const approved = list.filter((item) => item.status === 'APPROVED')
        const initialLayout = detail.layoutConfig
          ? (detail.layoutConfig as unknown as CollectionPageBuilderData)
          : buildDefaultCollectionLayout(detail, approved)
        latestDraftRef.current = initialLayout
        setLayoutData(initialLayout)
        setLayoutRevision((prev) => prev + 1)
        setStatusTab(
          list.some((item) => item.status === 'PENDING')
            ? 'PENDING'
            : 'APPROVED',
        )
      } catch (err) {
        if (!cancelled) {
          setCollection(null)
          setSubmissions([])
          latestDraftRef.current = null
          setLayoutData(null)
          toast.error(
            getApiErrorMessage(err, 'Không thể tải dữ liệu bộ sưu tập'),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [collectionId])

  const isReadOnly = collection?.computedStatus === 'ENDED'

  const statusCounts = useMemo(
    () => computeSubmissionStatusCounts(submissions),
    [submissions],
  )

  const approvedProducts = useMemo(
    () =>
      submissions
        .filter((item) => item.status === 'APPROVED')
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [submissions],
  )

  const visibleSubmissions = useMemo(
    () => filterAdminSubmissions(submissions, statusTab, searchKeyword),
    [submissions, statusTab, searchKeyword],
  )

  const bumpLayoutRevision = useCallback(
    () => setLayoutRevision((prev) => prev + 1),
    [],
  )

  // Lưu bản nháp thay đổi từ Puck vào ref (không gọi setState lên cha trên mỗi cú gõ phím)
  const handleDraftChange = useCallback((nextData: CollectionPageBuilderData) => {
    latestDraftRef.current = nextData
  }, [])

  const syncLayoutUpdate = useCallback(
    (action: SetStateAction<CollectionPageBuilderData | null>) => {
      setLayoutData((prev) => {
        const base = latestDraftRef.current ?? prev
        const next = typeof action === 'function' ? action(base) : action
        latestDraftRef.current = next
        return next
      })
    },
    [],
  )

  const { approveProduct, rejectProduct, saveLayout } =
    useAdminSubmissionActions({
      collectionId,
      submissions,
      approvedProducts,
      isReadOnly,
      setSubmissions,
      setLayoutData: syncLayoutUpdate,
      bumpLayoutRevision,
    })

  return {
    collection,
    approvedProducts,
    visibleSubmissions,
    statusCounts,
    layoutData,
    layoutRevision,
    workspaceTab,
    statusTab,
    searchKeyword,
    isLoading,
    isReadOnly,
    setWorkspaceTab,
    setStatusTab,
    setSearchKeyword,
    approveProduct,
    rejectProduct,
    handleDraftChange,
    saveLayout,
  }
}
