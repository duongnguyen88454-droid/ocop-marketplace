import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { number, money, displayDate } from '../../utils/adminDashboard'
import type { HtxProductPerformanceItem } from '../../types/sellerDashboard.types'
import { NoData } from '../shared/ReportPanel'
export function ProductPerformanceTable({
  items,
  select,
}: {
  items: HtxProductPerformanceItem[]
  select: (id: string) => void
}) {
  if (!items.length) return <NoData />
  const rows = [...items]
    .sort((a, b) => b.revenueInPeriod - a.revenueInPeriod)
    .map((p) => (
      <TableRow key={p.productId}>
        <TableCell>
          <button
            onClick={() => select(p.productId)}
            className="max-w-64 text-left font-medium whitespace-normal text-primary hover:underline"
          >
            {p.productName}
          </button>
        </TableCell>
        <TableCell>{number(p.unitsSoldInPeriod)}</TableCell>
        <TableCell>{money(p.revenueInPeriod)}</TableCell>
        <TableCell>{number(p.productViews)}</TableCell>
        <TableCell>
          {number(p.addToCartCount)} · {number(p.viewToCartRate)}%
        </TableCell>
        <TableCell>
          {p.reviewCount ? number(p.avgRating) + ' / 5 (' + p.reviewCount + ')' : 'Chưa có'}
        </TableCell>
        <TableCell>{number(p.availableStock)}</TableCell>
        <TableCell>{p.nearestExpiryDate ? displayDate(p.nearestExpiryDate) : '—'}</TableCell>
      </TableRow>
    ))
  return (
    <div className="max-h-96 overflow-auto rounded-lg border tabular-nums">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Sản phẩm</TableHead>
            <TableHead>Đã bán</TableHead>
            <TableHead>Doanh thu</TableHead>
            <TableHead>Lượt xem</TableHead>
            <TableHead>Thêm giỏ · Tỷ lệ</TableHead>
            <TableHead>Đánh giá</TableHead>
            <TableHead>Tồn kho</TableHead>
            <TableHead>Hạn gần nhất</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{rows}</TableBody>
      </Table>
    </div>
  )
}
