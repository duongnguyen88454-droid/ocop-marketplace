import type { ReactNode } from 'react'
import { AwardIcon } from 'lucide-react'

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

import type { OcopCertificateSummary } from '../../../types/producer.types'
import { CertificatePagination } from './CertificatePagination'

interface CertificateTableProps {
  certificates: OcopCertificateSummary[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onViewDetail: (certificateId: string) => void
}

// Hiển thị trạng thái trống khi không có chứng nhận OCOP phù hợp
function renderEmptyState() {
  return (
    <div className="flex min-h-[570px] flex-col items-center justify-center gap-2 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <AwardIcon className="size-5" />
      </div>
      <p className="text-sm font-medium text-foreground">
        Không tìm thấy chứng nhận OCOP phù hợp
      </p>
    </div>
  )
}

// Hiển thị khung bảng danh sách chứng nhận OCOP
function renderTableContent(tableRows: ReactNode) {
  return (
    <div className="min-h-[570px] overflow-x-auto">
      <Table className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="w-[25%] px-5 py-4 font-medium">Sản phẩm</TableHead>
            <TableHead className="w-[22%] px-5 py-4 font-medium">Hợp tác xã</TableHead>
            <TableHead className="w-[10%] px-5 py-4 text-center font-medium">Hạng sao</TableHead>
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

// Bảng hiển thị danh sách chứng nhận OCOP và nút xem chi tiết
export function CertificateTable({
  certificates,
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

      <TableCell className="px-5 py-3.5">
        <p>{APPROVAL_STATUS_LABELS[cert.status]}</p>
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
    <div className="flex flex-col overflow-hidden rounded-lg border border-border">
      {certificates.length === 0 ? renderEmptyState() : renderTableContent(tableRows)}

      <CertificatePagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
      />
    </div>
  )
}

