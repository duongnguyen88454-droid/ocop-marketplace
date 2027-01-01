import { ExternalLinkIcon, FileCheck2Icon } from 'lucide-react'

import { Separator } from '@/components/ui/separator'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import { formatShortDateVn } from '../../../../utils/collectionMeta'

interface AdminSubmissionPreviewBodyProps {
  item: AdminSubmissionProductItem
}

function formatPriceVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`
}

// Nội dung xem nhanh chi tiết sản phẩm + giấy minh chứng xác nhận OCOP bên trong Dialog
export function AdminSubmissionPreviewBody({
  item,
}: AdminSubmissionPreviewBodyProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto pr-1">
      <div className="grid gap-4 sm:grid-cols-12">
        <div className="overflow-hidden rounded-xl bg-muted sm:col-span-5">
          {item.thumbnailUrl ? (
            <img
              src={item.thumbnailUrl}
              alt={item.productName}
              className="aspect-[4/3] h-full w-full object-cover"
            />
          ) : (
            <div className="grid aspect-[4/3] w-full place-items-center text-sm text-muted-foreground">
              Chưa có ảnh
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-3.5 text-sm sm:col-span-7">
          <div>
            <p className="text-xs text-muted-foreground">Giá sỉ từ</p>
            <p className="font-semibold text-primary tabular-nums">
              {formatPriceVnd(item.wholesalePrice)} / SP
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Hạng OCOP</p>
            <p className="font-semibold text-foreground">{item.ocopStar} sao</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Tồn kho khả dụng</p>
            <p className="font-medium text-foreground tabular-nums">
              {item.availableStock} SP
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">MOQ &amp; Khối lượng</p>
            <p className="font-medium text-foreground tabular-nums">
              {item.moq} SP
              {item.weightKg !== undefined ? ` · ${item.weightKg} kg` : ''}
            </p>
          </div>
          <div className="col-span-2 border-t border-border/60 pt-2 text-xs text-muted-foreground">
            <span>Ngày nộp: {formatShortDateVn(item.submittedAt)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Mô tả sản phẩm
        </h4>
        <p className="text-sm leading-relaxed text-foreground/90">
          {item.description ??
            'Sản phẩm OCOP đăng ký trực tiếp từ Hợp tác xã, đáp ứng đầy đủ chứng nhận và tồn kho theo tiêu chí chiến dịch.'}
        </p>
      </div>

      <Separator />

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <FileCheck2Icon className="size-3.5 text-primary" />
            <span>Giấy minh chứng xác nhận OCOP</span>
          </h4>
          <span className="text-xs text-muted-foreground">
            {item.ocopDecisionNumber ?? 'Chưa có số QĐ'}
            {item.ocopCertExpiry
              ? ` · Hiệu lực đến ${formatShortDateVn(item.ocopCertExpiry)}`
              : ''}
          </span>
        </div>

        {item.ocopCertFileUrl ? (
          <a
            href={item.ocopCertFileUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative block overflow-hidden rounded-xl bg-muted"
          >
            <img
              src={item.ocopCertFileUrl}
              alt={`Giấy chứng nhận OCOP ${item.productName}`}
              className="max-h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-black/65 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
              <span>Xem bản gốc</span>
              <ExternalLinkIcon className="size-3" />
            </span>
          </a>
        ) : (
          <div className="rounded-xl bg-muted/40 px-4 py-5 text-center text-xs text-muted-foreground">
            Chưa có ảnh giấy chứng nhận OCOP đính kèm.
          </div>
        )}
      </div>

      {item.status === 'REJECTED' && item.rejectReason && (
        <div className="rounded-xl bg-destructive/8 p-3 text-xs text-destructive">
          <strong>Lý do từ chối:</strong> {item.rejectReason}
        </div>
      )}
    </div>
  )
}
