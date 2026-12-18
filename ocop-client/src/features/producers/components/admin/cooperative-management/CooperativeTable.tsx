import { Building2Icon } from 'lucide-react'

import { DataTableShell } from '@/components/data-table'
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

interface CooperativeTableProps {
  cooperatives: CoopApplicationSummary[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (coopId: string) => void
}

// Bảng danh sách hồ sơ hợp tác xã kèm nút xem chi tiết và phân trang
export function CooperativeTable({
  cooperatives,
  isLoading,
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
    <DataTableShell
      isLoading={isLoading}
      isEmpty={cooperatives.length === 0}
      loadingText="Đang tải danh sách hồ sơ HTX..."
      emptyText="Không tìm thấy hồ sơ hợp tác xã phù hợp"
      emptyIcon={<Building2Icon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="hồ sơ HTX"
      onPageChange={onPageChange}
    >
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
    </DataTableShell>
  )
}
