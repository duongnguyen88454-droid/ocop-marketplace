import { AwardIcon } from 'lucide-react'

import { ApprovalStatusIcon } from '@/components/approval'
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
import { formatDate } from '@/utils'

import type { OcopCertificateSummary } from '../../../types/producer.types'

interface CertificateTableProps {
  certificates: OcopCertificateSummary[]
  isLoading: boolean
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (certificateId: string) => void
}

// Bảng danh sách chứng nhận OCOP kèm nút xem chi tiết và phân trang
export function CertificateTable({
  certificates,
  isLoading,
  page,
  limit,
  total,
  onPageChange,
  onViewDetail,
}: CertificateTableProps) {
  const tableRows = certificates.map((cert) => (
    <TableRow
      key={cert.id}
      className="h-[65px] odd:bg-background even:bg-muted/30"
    >
      <TableCell className="px-5 py-3.5">
        <span className="block truncate font-medium text-foreground">
          {cert.productName}
        </span>
      </TableCell>

      <TableCell className="px-5 py-3.5">
        <span className="block truncate text-sm text-muted-foreground">
          {cert.cooperativeName}
        </span>
      </TableCell>

      <TableCell className="px-5 py-3.5 text-center text-sm font-medium text-foreground">
        {cert.starRating}/5
      </TableCell>

      <TableCell className="px-5 py-3.5 text-center">
        <ApprovalStatusIcon status={cert.status} />
      </TableCell>

      <TableCell className="px-5 py-3.5 text-sm text-muted-foreground">
        {formatDate(cert.createdAt)}
      </TableCell>

      <TableCell className="px-5 py-3.5 text-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewDetail(cert.id)}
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
      isEmpty={certificates.length === 0}
      loadingText="Đang tải danh sách chứng nhận OCOP..."
      emptyText="Không tìm thấy chứng nhận OCOP phù hợp"
      emptyIcon={<AwardIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="chứng nhận OCOP"
      onPageChange={onPageChange}
    >
      <Table className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="w-[25%] px-5 py-4 font-medium">Sản phẩm</TableHead>
            <TableHead className="w-[22%] px-5 py-4 font-medium">Hợp tác xã</TableHead>
            <TableHead className="w-[10%] px-5 py-4 text-center font-medium">Hạng sao</TableHead>
            <TableHead className="w-[15%] px-5 py-4 text-center font-medium">Trạng thái</TableHead>
            <TableHead className="w-[13%] px-5 py-4 font-medium">Ngày gửi</TableHead>
            <TableHead className="w-[15%] px-5 py-4 text-center font-medium">Thao tác</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{tableRows}</TableBody>
      </Table>
    </DataTableShell>
  )
}
