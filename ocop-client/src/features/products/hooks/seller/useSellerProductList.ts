import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { getHtxProducts, updateHtxProduct } from '../../api/htxProductsApi'
import type {
  HtxProductSummary,
  ProductCertificateStatus,
  SellerProductsFilter,
} from '../../types/product.types'

const PAGE_LIMIT = 8

const INITIAL_FILTER: SellerProductsFilter = {
  keyword: '',
  isActive: 'ALL',
  certificateStatus: 'PENDING',
}

// Hook quản lý danh sách sản phẩm, bộ lọc, phân trang và bật/tắt mở bán nhanh
export function useSellerProductList() {
  const [products, setProducts] = useState<HtxProductSummary[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<SellerProductsFilter>(INITIAL_FILTER)
  const [appliedFilter, setAppliedFilter] =
    useState<SellerProductsFilter>(INITIAL_FILTER)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState('')
  const [togglingIds, setTogglingIds] = useState<string[]>([])

  const requestKey = JSON.stringify({
    keyword: appliedFilter.keyword,
    isActive: appliedFilter.isActive,
    certificateStatus: appliedFilter.certificateStatus,
    page,
    reloadKey,
  })
  const isLoading = loadedKey !== requestKey

  // Gọi GET /htx/products khi bấm Tìm kiếm, Xóa lọc, chuyển trang hoặc làm mới
  useEffect(() => {
    let cancelled = false

    const fetchProducts = async () => {
      try {
        const result = await getHtxProducts({
          keyword: appliedFilter.keyword || undefined,
          isActive:
            appliedFilter.isActive === 'ALL'
              ? undefined
              : appliedFilter.isActive === 'true',
          certificateStatus:
            appliedFilter.certificateStatus === 'ALL'
              ? undefined
              : appliedFilter.certificateStatus,
          page,
          limit: PAGE_LIMIT,
        })

        if (!cancelled) {
          setProducts(result.items)
          setTotal(result.total)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải danh sách sản phẩm.'),
          )
        }
      } finally {
        if (!cancelled) {
          setLoadedKey(requestKey)
        }
      }
    }

    void fetchProducts()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.keyword,
    appliedFilter.isActive,
    appliedFilter.certificateStatus,
    page,
    reloadKey,
    requestKey,
  ])

  // Làm mới lại danh sách hiện tại (tùy chọn quay về trang 1)
  const refreshList = (resetPage = false) => {
    if (resetPage) setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Cập nhật từ khóa đang nhập
  const handleKeywordChange = (keyword: string) => {
    setFilter((prev) => ({ ...prev, keyword }))
  }

  // Cập nhật bộ lọc trạng thái bán đang chọn
  const handleIsActiveChange = (isActive: 'ALL' | 'true' | 'false') => {
    setFilter((prev) => ({ ...prev, isActive }))
  }

  // Cập nhật bộ lọc trạng thái chứng nhận OCOP đang chọn
  const handleCertStatusChange = (
    certificateStatus: ProductCertificateStatus | 'ALL',
  ) => {
    setFilter((prev) => ({ ...prev, certificateStatus }))
  }

  // Áp dụng bộ lọc hiện tại và gọi API GET /htx/products
  const handleSearch = () => {
    setAppliedFilter({ ...filter, keyword: filter.keyword.trim() })
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Xóa bộ lọc về mặc định và gọi lại API từ trang 1
  const handleResetFilter = () => {
    setFilter(INITIAL_FILTER)
    setAppliedFilter(INITIAL_FILTER)
    setPage(1)
    setReloadKey((prev) => prev + 1)
  }

  // Optimistic UI: bật/tắt trạng thái mở bán ngay tại 0ms, rollback nếu API báo lỗi
  const handleToggleActive = async (target: HtxProductSummary) => {
    if (togglingIds.includes(target.id)) return

    const previousActive = target.isActive
    const nextActive = !previousActive

    setTogglingIds((prev) => [...prev, target.id])
    setProducts((prev) =>
      prev.map((item) =>
        item.id === target.id ? { ...item, isActive: nextActive } : item,
      ),
    )

    try {
      await updateHtxProduct(target.id, { isActive: nextActive })
      toast.success(
        nextActive
          ? `Đã mở bán sản phẩm "${target.name}".`
          : `Đã tạm ẩn sản phẩm "${target.name}".`,
      )
    } catch (error) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, isActive: previousActive } : item,
        ),
      )
      toast.error(
        getApiErrorMessage(error, 'Không thể thay đổi trạng thái bán sản phẩm.'),
      )
    } finally {
      setTogglingIds((prev) => prev.filter((id) => id !== target.id))
    }
  }

  return {
    products,
    total,
    isLoading,
    togglingIds,
    filter,
    page,
    limit: PAGE_LIMIT,
    setPage,
    refreshList,
    handleKeywordChange,
    handleIsActiveChange,
    handleCertStatusChange,
    handleSearch,
    handleResetFilter,
    handleToggleActive,
  }
}

