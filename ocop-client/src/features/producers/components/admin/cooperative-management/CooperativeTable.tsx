import type { ReactNode } from 'react'
import { Building2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { APPROVAL_STATUS_LABELS, formatDate } from '@/utils'

import type { CoopApplicationSummary } from '../../../types/producer.types'
import { CooperativePagination } from './CooperativePagination'

interface CooperativeTableProps {
  cooperatives: CoopApplicationSummary[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (coopId: string) => void
}

// Hiển thị trạng thái trống khi không có hồ sơ hợp tác xã phù hợp
function renderEmptyState() {
  return (
    <div className="flex min-h-[570px] flex-col items-center justify-center gap-2 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Building2Icon className="size-5" />
      </div>
      <p className="text-sm font-medium text-foreground">
        Không tìm thấy hồ sơ hợp tác xã phù hợp
      </p>
    </div>
  )
}

// Hiển thị khung bảng danh sách hồ sơ hợp tác xã
function renderTableContent(tableRows: ReactNode) {
  return (
    <div className="min-h-[570px] overflow-x-auto">
      <Table className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="w-[57%] px-5 py-4 font-medium">Tên hợp tác xã</TableHead>
            <TableHead className="w-[15%] px-5 py-4 font-medium">Trạng thái</TableHead>
            <TableHead className="w-[13%] px-5 py-4 font-medium">Ngày gửi</TableHead>
            <TableHead className="w-[15%] px-5 py-4 text-center font-medium">Thao tác</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{tableRows}</TableBody>
      </Table>
    </div>
  )
}

// Bảng hiển thị danh sách hồ sơ hợp tác xã và nút xem chi tiết
export function CooperativeTable({
  cooperatives,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
}: CooperativeTableProps) {
  const tableRows = cooperatives.map((coop) => (
    <TableRow
      key={coop.coopId}
      className="h-[65px] odd:bg-background even:bg-muted/30"
    >
      <TableCell className="px-5 py-3.5">
        <span className="block truncate font-medium text-foreground">
          {coop.cooperativeName}
        </span>
      </TableCell>

      <TableCell className="px-5 py-3.5">
        <p>{APPROVAL_STATUS_LABELS[coop.approvalStatus]}</p>
      </TableCell>

      <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
        {formatDate(coop.createdAt)}
      </TableCell>

      <TableCell className="px-5 py-3.5 text-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewDetail(coop.coopId)}
          className="w-28 justify-center"
        >
          Xem chi tiết
        </Button>
      </TableCell>
    </TableRow>
  ))

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      {cooperatives.length === 0 ? renderEmptyState() : renderTableContent(tableRows)}

      <CooperativePagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
      />
    </div>
  )
}

