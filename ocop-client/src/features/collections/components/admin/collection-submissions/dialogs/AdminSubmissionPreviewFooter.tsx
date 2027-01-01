import { CheckIcon, Trash2Icon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'

import type { AdminSubmissionProductItem } from '../../../../types/collection.types'

interface AdminSubmissionPreviewFooterProps {
  item: AdminSubmissionProductItem
  isReadOnly: boolean
  onClose: () => void
  onApprove: (productId: string) => void
  onRequestReject: (item: AdminSubmissionProductItem) => void
}

// Thanh nút quyết định Duyệt / Từ chối / Gỡ ở chân Dialog xem chi tiết sản phẩm
export function AdminSubmissionPreviewFooter({
  item,
  isReadOnly,
  onClose,
  onApprove,
  onRequestReject,
}: AdminSubmissionPreviewFooterProps) {
  if (isReadOnly || (item.status !== 'PENDING' && item.status !== 'APPROVED')) {
    return (
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </DialogFooter>
    )
  }

  return (
    <DialogFooter>
      <Button type="button" variant="outline" onClick={onClose}>
        Đóng
      </Button>
      {item.status === 'PENDING' ? (
        <>
          <Button
            type="button"
            variant="outline"
            className="gap-1.5 text-destructive hover:text-destructive"
            onClick={() => {
              onClose()
              onRequestReject(item)
            }}
          >
            <XIcon className="size-4" />
            <span>Từ chối</span>
          </Button>
          <Button
            type="button"
            className="gap-1.5"
            onClick={() => {
              onApprove(item.productId)
              onClose()
            }}
          >
            <CheckIcon className="size-4" />
            <span>Duyệt sản phẩm</span>
          </Button>
        </>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="gap-1.5 text-destructive hover:text-destructive"
          onClick={() => {
            onClose()
            onRequestReject(item)
          }}
        >
          <Trash2Icon className="size-4" />
          <span>Gỡ khỏi bộ sưu tập</span>
        </Button>
      )}
    </DialogFooter>
  )
}
