import { useState } from 'react'
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { SortingState } from '@tanstack/react-table'
import { PackageSearchIcon } from 'lucide-react'
import { Link } from 'react-router'

import { DataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'

import { useBuyerOrders } from '../../../hooks/buyer/useBuyerOrders'
import { buyerOrderColumns } from '../../../utils/buildBuyerOrderColumns'
import { OrderStatusFilterBar } from '../shared'

// Trang danh sách Đơn hàng của tôi (/orders) bản Mobile dùng DataTable chuẩn kiến trúc tablecn (v8)
export function BuyerOrdersMobile() {
  const {
    filteredOrders,
    totalFilteredOrders,
    isLoading,
    statusFilter,
    statusCounts,
    keyword,
    setStatusFilter,
    setKeyword,
  } = useBuyerOrders()

  const [sorting, setSorting] = useState<SortingState>([])

  const table = useReactTable({
    data: filteredOrders,
    autoResetPageIndex: false,
    columns: buyerOrderColumns,
    getRowId: (order) => order.id,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  })

  return (
    <div className="px-3 py-4">
      {isLoading ? (
        <ListRowsSkeleton rows={5} />
      ) : (
        <DataTable
          table={table}
          showTotalCount={false}
          showPageSizeSelector={false}
          toolbar={
            <OrderStatusFilterBar
              totalOrders={totalFilteredOrders}
              statusFilter={statusFilter}
              statusCounts={statusCounts}
              keyword={keyword}
              onStatusChange={(status) => {
                table.setPageIndex(0)
                setStatusFilter(status)
              }}
              onKeywordChange={(value) => {
                table.setPageIndex(0)
                setKeyword(value)
              }}
            />
          }
          emptyState={
            <div className="flex flex-col items-center justify-center rounded-xl bg-card px-4 py-12 text-center shadow-xs">
              <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary-light text-primary">
                <PackageSearchIcon className="size-6" />
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Không tìm thấy đơn hàng nào
              </h2>
              <Link
                to="/products"
                className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                Khám phá sản phẩm
              </Link>
            </div>
          }
        />
      )}
    </div>
  )
}
