import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
} from '@/components/ui/table'
import type { Detail, Filters } from '../../types/adminDashboard.types'
import { displayDate, money, number } from '../../utils/adminDashboard'
import { useAdminReport } from '../../hooks/admin/useAdminReport'
import { NoData, ReportBody } from '../shared/ReportPanel'
export function DashboardDetailSheet({
  filters,
  detail,
  close,
}: {
  filters: Filters
  detail: Detail
  close: () => void
}) {
  const [page, setPage] = useState(1)
  const { title, ...query } = detail
  const params = { ...filters, ...query, page, limit: 10 }
  const report = useAdminReport('drill-down', params)
  const products = detail.type === 'products'
  const orders = detail.type === 'orders' || detail.alertCategory === 'order_cancelled'
  return (
    <Sheet
      open
      onOpenChange={(value) => {
        if (!value) close()
      }}
    >
      <SheetContent className="w-full gap-3 overflow-y-auto sm:max-w-3xl">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {displayDate(params.from)} – {displayDate(params.to)}
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-5">
          <ReportBody report={report}>
            {({ items, total }) => {
              if (!items.length) return <NoData />
              const rows = items.map((item) => {
                if ('subOrderId' in item)
                  return (
                    <TableRow key={item.subOrderId}>
                      <TableCell>{item.orderCode}</TableCell>
                      <TableCell>{item.cooperativeName}</TableCell>
                      <TableCell>{money(item.subTotal + item.shippingFee)}</TableCell>
                    </TableRow>
                  )
                if ('productId' in item)
                  return (
                    <TableRow key={item.productId}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell>{number(item.unitsSoldInPeriod)}</TableCell>
                      <TableCell>{money(item.revenueInPeriod)}</TableCell>
                    </TableRow>
                  )
                return (
                  <TableRow key={item.referenceId + item.occurredAt}>
                    <TableCell className="whitespace-normal">{item.title}</TableCell>
                    <TableCell className="whitespace-normal">{item.detail}</TableCell>
                    <TableCell>{new Date(item.occurredAt).toLocaleString('vi-VN')}</TableCell>
                  </TableRow>
                )
              })
              return (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          {products ? 'Sản phẩm' : orders ? 'Mã đơn' : 'Sự kiện'}
                        </TableHead>
                        <TableHead>{products ? 'Đã bán' : orders ? 'HTX' : 'Chi tiết'}</TableHead>
                        <TableHead>
                          {products ? 'Doanh thu' : orders ? 'Gồm phí giao hàng' : 'Thời gian'}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>{rows}</TableBody>
                  </Table>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <Button
                      variant="outline"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Trước
                    </Button>
                    Trang {page} · {number(total)} dòng
                    <Button
                      variant="outline"
                      disabled={page * 10 >= total}
                      onClick={() => setPage(page + 1)}
                    >
                      Sau
                    </Button>
                  </div>
                </>
              )
            }}
          </ReportBody>
        </div>
      </SheetContent>
    </Sheet>
  )
}
