import { PackageIcon } from 'lucide-react'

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

import type { HtxProductSummary } from '../../../types/product.types'
import { formatVnd } from '../../../utils/productStatus'

interface ProductTableProps {
  products: HtxProductSummary[]
  isLoading: boolean
  togglingIds: string[]
  page: number
  limit: number
  total: number
  onPageChange: (nextPage: number) => void
  onToggleActive: (product: HtxProductSummary) => void
  onViewDetail: (productId: string) => void
  onResubmitProduct: (productId: string) => void
}

// Bảng danh sách sản phẩm của HTX kèm bảng giá sỉ, trạng thái OCOP và thao tác nhanh
export function ProductTable({
  products,
  isLoading,
  togglingIds,
  page,
  limit,
  total,
  onPageChange,
  onToggleActive,
  onViewDetail,
  onResubmitProduct,
}: ProductTableProps) {
  const tableRows = products.map((product) => {
    const firstTier = product.tiers[0]
    const lowestPrice =
      product.tiers.length > 0
        ? product.tiers[product.tiers.length - 1].unitPrice
        : null
    const canResubmitCert =
      product.latestCertificateStatus === 'REJECTED' ||
      product.latestCertificateStatus === 'EXPIRED'
    const canToggleActive =
      product.isActive || product.latestCertificateStatus === 'APPROVED'
    const isToggling = togglingIds.includes(product.id)

    return (
      <TableRow
        key={product.id}
        className="h-[65px] odd:bg-background even:bg-muted/30"
      >
        <TableCell className="px-5 py-3.5">
          <div className="flex flex-col overflow-hidden">
            <span className="truncate font-medium text-foreground">
              {product.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {product.ocopStar ? `OCOP ${product.ocopStar} sao` : 'Chưa gắn sao OCOP'} · Đánh giá{' '}
              {product.ratingAvg.toFixed(1)}/5 · Đã bán {product.soldCount}
            </span>
          </div>
        </TableCell>

        <TableCell className="px-5 py-3.5 text-sm">
          {firstTier && lowestPrice !== null ? (
            <div className="flex flex-col">
              <span className="font-medium text-foreground">
                {formatVnd(lowestPrice)}
              </span>
              <span className="text-xs text-muted-foreground">
                MOQ: {firstTier.minQuantity} ({product.tiers.length} bậc)
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </TableCell>

        <TableCell className="px-5 py-3.5 text-center text-sm">
          <p className={product.isActive ? 'text-primary font-medium' : 'text-muted-foreground'}>
            {product.isActive ? 'Đang mở bán' : 'Đang tạm ẩn'}
          </p>
        </TableCell>

        <TableCell className="px-5 py-3.5 text-center">
          <ApprovalStatusIcon
            status={product.latestCertificateStatus}
            emptyLabel="Chưa có chứng nhận OCOP"
          />
        </TableCell>

        <TableCell className="px-5 py-3.5 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onViewDetail(product.id)}
              className="w-20 justify-center"
            >
              Chi tiết
            </Button>

            {canResubmitCert ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onResubmitProduct(product.id)}
                className="w-24 justify-center border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              >
                Nộp lại
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isToggling || !canToggleActive}
                onClick={() => onToggleActive(product)}
                className="w-24 justify-center"
              >
                {product.isActive ? 'Tạm ẩn' : 'Mở bán'}
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
    )
  })

  return (
    <DataTableShell
      isLoading={isLoading}
      isEmpty={products.length === 0}
      loadingText="Đang tải danh sách sản phẩm..."
      emptyText="Chưa có sản phẩm nào phù hợp"
      emptyIcon={<PackageIcon className="size-5" />}
      page={page}
      limit={limit}
      total={total}
      itemLabel="sản phẩm"
      onPageChange={onPageChange}
    >
      <Table className="table-fixed">
        <TableHeader className="sticky top-0 z-10 bg-muted">
          <TableRow>
            <TableHead className="w-[33%] px-5 py-4 font-medium">Sản phẩm</TableHead>
            <TableHead className="w-[18%] px-5 py-4 font-medium">Giá sỉ từ</TableHead>
            <TableHead className="w-[14%] px-5 py-4 text-center font-medium">Trạng thái</TableHead>
            <TableHead className="w-[15%] px-5 py-4 text-center font-medium">Chứng nhận OCOP</TableHead>
            <TableHead className="w-[20%] px-5 py-4 text-center font-medium">Thao tác</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{tableRows}</TableBody>
      </Table>
    </DataTableShell>
  )
}

