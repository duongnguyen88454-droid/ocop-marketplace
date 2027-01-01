import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getProvinceDisplayName } from '@/constants/vietnamProvinces'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'
import { SUBMISSION_STATUS_META } from '../../../../utils/collectionMeta'
import { AdminSubmissionPreviewBody } from './AdminSubmissionPreviewBody'
import { AdminSubmissionPreviewFooter } from './AdminSubmissionPreviewFooter'

interface AdminSubmissionPreviewDialogProps {
  item: AdminSubmissionProductItem | null
  isReadOnly: boolean
  onClose: () => void
  onApprove: (productId: string) => void
  onRequestReject: (item: AdminSubmissionProductItem) => void
}

// Hộp thoại xem chi tiết sản phẩm & giấy chứng nhận OCOP trước khi Admin quyết định Duyệt / Từ chối
export function AdminSubmissionPreviewDialog({
  item,
  isReadOnly,
  onClose,
  onApprove,
  onRequestReject,
}: AdminSubmissionPreviewDialogProps) {
  const statusMeta = item ? SUBMISSION_STATUS_META[item.status] : null

  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="flex max-h-[88vh] flex-col gap-4 sm:max-w-2xl">
        {item && statusMeta && (
          <>
            <DialogHeader className="pr-8">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-medium ${statusMeta.textClass}`}
                >
                  <span
                    className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>
              </div>
              <DialogTitle className="text-base leading-snug">
                {item.productName}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {item.cooperativeName}
                {item.provinceCode
                  ? ` · ${getProvinceDisplayName(item.provinceCode)}`
                  : ''}
              </DialogDescription>
            </DialogHeader>

            <AdminSubmissionPreviewBody item={item} />

            <AdminSubmissionPreviewFooter
              item={item}
              isReadOnly={isReadOnly}
              onClose={onClose}
              onApprove={onApprove}
              onRequestReject={onRequestReject}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

