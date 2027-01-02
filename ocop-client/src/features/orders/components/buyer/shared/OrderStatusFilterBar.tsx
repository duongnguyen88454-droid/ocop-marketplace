import type { ReactNode } from 'react'

import { SearchBar } from '@/components/common'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import type { BuyerOrderStatusFilter } from '../../../hooks/buyer/useBuyerOrders'
import { ORDER_STATUS_TABS } from '../../../utils/orderStatusConfig'

interface OrderStatusFilterBarProps {
  totalOrders: number
  statusFilter: BuyerOrderStatusFilter
  statusCounts: Record<BuyerOrderStatusFilter, number>
  keyword: string
  onStatusChange: (status: BuyerOrderStatusFilter) => void
  onKeywordChange: (keyword: string) => void
  rightSlot?: ReactNode
}

// Thanh tiêu đề & bộ lọc tối giản tích hợp slot View Options chuẩn tablecn
export function OrderStatusFilterBar({
  totalOrders,
  statusFilter,
  statusCounts,
  keyword,
  onStatusChange,
  onKeywordChange,
  rightSlot,
}: OrderStatusFilterBarProps) {
  const activeTabLabel =
    ORDER_STATUS_TABS.find((t) => t.value === statusFilter)?.label ?? 'Tất cả'

  const selectItems = ORDER_STATUS_TABS.map((tab) => (
    <SelectItem key={tab.value} value={tab.value}>
      {tab.label} ({statusCounts[tab.value]})
    </SelectItem>
  ))

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex items-baseline gap-2">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Đơn hàng của tôi
        </h1>
        <span className="text-sm text-muted-foreground">({totalOrders})</span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="w-full sm:w-60">
          <SearchBar
            value={keyword}
            onValueChange={onKeywordChange}
            onSearch={onKeywordChange}
            placeholder="Tìm mã đơn, HTX, sản phẩm..."
            shortcut=""
            enableShortcut={false}
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            if (value) onStatusChange(value as BuyerOrderStatusFilter)
          }}
        >
          <SelectTrigger className="h-9 w-full rounded-lg border-0 bg-muted/65 px-3 text-sm sm:w-44">
            <SelectValue>
              {activeTabLabel} ({statusCounts[statusFilter]})
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">{selectItems}</SelectContent>
        </Select>

        {rightSlot}
      </div>
    </div>
  )
}
