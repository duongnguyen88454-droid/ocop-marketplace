import type { ColumnDef } from '@tanstack/react-table'

import { ApprovalStatusIcon } from '@/components/approval'
import type { ResponsiveColumnMeta } from '@/components/data-table'
import { Button } from '@/components/ui/button'

import type { HtxProductSummary } from '../types/product.types'
import { formatVnd } from '../utils/productStatus'

interface BuildSellerProductColumnsParams {
  togglingIds: string[]
  onToggleActive: (product: HtxProductSummary) => void
  onViewDetail: (productId: string) => void
  onResubmitProduct: (productId: string) => void
}

// Khai báo cấu hình cột cho bảng Quản lý sản phẩm HTX
export function buildSellerProductColumns({
  togglingIds,
  onToggleActive,
  onViewDetail,
  onResubmitProduct,
}: BuildSellerProductColumnsParams): ColumnDef<HtxProductSummary>[] {
  return [
    {
      id: 'name',
      header: 'Sản phẩm',
      meta: { headerClassName: 'w-[33%]' } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const product = row.original
        return (
          <div className="flex flex-col overflow-hidden">
            <span className="truncate font-medium text-foreground">
              {product.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {product.ocopStar
                ? `OCOP ${product.ocopStar} sao`
                : 'Chưa gắn sao OCOP'}{' '}
              · Đánh giá {product.ratingAvg.toFixed(1)}/5 · Đã bán{' '}
              {product.soldCount}
            </span>
          </div>
        )
      },
    },
    {
      id: 'wholesalePrice',
      header: 'Giá sỉ từ',
      meta: {
        headerClassName: 'w-[18%]',
        cellClassName: 'text-sm',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const product = row.original
        const firstTier = product.tiers[0]
        const lowestPrice =
          product.tiers.length > 0
            ? product.tiers[product.tiers.length - 1].unitPrice
            : null

        if (!firstTier || lowestPrice === null) {
          return <span className="text-muted-foreground">—</span>
        }

        return (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {formatVnd(lowestPrice)}
            </span>
            <span className="text-xs text-muted-foreground">
              MOQ: {firstTier.minQuantity} ({product.tiers.length} bậc)
            </span>
          </div>
        )
      },
    },
    {
      id: 'isActive',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: 'text-sm @[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <p
          className={
            row.original.isActive
              ? 'font-medium text-primary'
              : 'text-muted-foreground'
          }
        >
          {row.original.isActive ? 'Đang mở bán' : 'Đang tạm ẩn'}
        </p>
      ),
    },
    {
      id: 'certificateStatus',
      header: 'Chứng nhận OCOP',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <ApprovalStatusIcon
          status={row.original.latestCertificateStatus}
          emptyLabel="Chưa có chứng nhận OCOP"
        />
      ),
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[20%] text-center',
        cellClassName: '@[48rem]:text-center',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const product = row.original
        const canResubmitCert =
          product.latestCertificateStatus === 'REJECTED' ||
          product.latestCertificateStatus === 'EXPIRED'
        const canToggleActive =
          product.isActive || product.latestCertificateStatus === 'APPROVED'
        const isToggling = togglingIds.includes(product.id)

        return (
          <div className="flex items-center justify-end gap-1.5 @[48rem]:justify-center">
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
        )
      },
    },
  ]
}

