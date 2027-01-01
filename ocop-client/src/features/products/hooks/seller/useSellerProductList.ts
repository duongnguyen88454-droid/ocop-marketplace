import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { usePaginatedFilterState } from '@/hooks'
import { getApiErrorMessage } from '@/utils'

import { getHtxProducts } from '../../api/htxProductsApi'
import type {
  HtxProductSummary,
  ProductCertificateStatus,
  SellerProductsFilter,
} from '../../types/product.types'
import { useSellerProductToggle } from './useSellerProductToggle'

const PAGE_LIMIT = 8

const INITIAL_FILTER: SellerProductsFilter = {
  keyword: '',
  isActive: 'ALL',
  certificateStatus: 'PENDING',
}

// Hook quản lý danh sách & bộ lọc sản phẩm HTX (tách optimistic toggle sang useSellerProductToggle)
export function useSellerProductList() {
  const [products, setProducts] = useState<HtxProductSummary[]>([])
  const [total, setTotal] = useState(0)

  const paging = usePaginatedFilterState(INITIAL_FILTER)
  const { appliedFilter, page, requestKey, markLoaded } = paging
  const { togglingIds, handleToggleActive } =
    useSellerProductToggle(setProducts)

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
        if (!cancelled) markLoaded(requestKey)
      }
    }

    void fetchProducts()
    return () => {
      cancelled = true
    }
  }, [
    appliedFilter.certificateStatus,
    appliedFilter.isActive,
    appliedFilter.keyword,
    markLoaded,
    page,
    requestKey,
  ])

  return {
    products,
    total,
    isLoading: paging.isLoading,
    togglingIds,
    filter: paging.filter,
    page: paging.page,
    limit: PAGE_LIMIT,
    setPage: paging.setPage,
    refreshList: paging.refresh,
    handleKeywordChange: (keyword: string) =>
      paging.setFilterField('keyword', keyword),
    handleIsActiveChange: (isActive: 'ALL' | 'true' | 'false') =>
      paging.setFilterField('isActive', isActive),
    handleCertStatusChange: (
      certificateStatus: ProductCertificateStatus | 'ALL',
    ) => paging.setFilterField('certificateStatus', certificateStatus),
    handleSearch: paging.handleSearch,
    handleResetFilter: paging.handleResetFilter,
    handleToggleActive,
  }
}
