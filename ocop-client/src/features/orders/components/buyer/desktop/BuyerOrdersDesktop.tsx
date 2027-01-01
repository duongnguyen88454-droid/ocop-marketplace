import { useState } from 'react'
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { SortingState, VisibilityState } from '@tanstack/react-table'
import { PackageSearchIcon } from 'lucide-react'
import { Link } from 'react-router'

import { DataTable, DataTableViewOptions } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'

import { useBuyerOrders } from '../../../hooks/buyer/useBuyerOrders'
import { buyerOrderColumns } from '../../../utils/buildBuyerOrderColumns'
import { OrderStatusFilterBar } from '../shared'

// Trang danh sách Đơn hàng của tôi (/orders) sử dụng bộ DataTable chuẩn kiến trúc tablecn (v8)
export function BuyerOrdersDesktop() {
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
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const table = useReactTable({
    data: filteredOrders,
    autoResetPageIndex: false,
    columns: buyerOrderColumns,
    getRowId: (order) => order.id,
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-5">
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
              rightSlot={<DataTableViewOptions table={table} />}
            />
          }
          emptyState={
            <div className="flex flex-col items-center justify-center rounded-xl bg-card px-6 py-16 text-center shadow-xs">
              <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <PackageSearchIcon className="size-7" />
              </span>
              <h2 className="text-base font-semibold text-foreground">
                Không tìm thấy đơn hàng nào
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Thử đổi bộ lọc trạng thái hoặc khám phá thêm đặc sản OCOP mới.
              </p>
              <Link
                to="/products"
                className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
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
