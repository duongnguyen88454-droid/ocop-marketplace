import { PencilIcon, QrCodeIcon, Trash2Icon } from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { ProductBatch } from '../../../types/batch.types'

interface BatchRowActionsProps {
  batch: ProductBatch
  isConfirming: boolean
  isMutating: boolean
  onOpenQr: (batch: ProductBatch) => void
  onOpenEdit: (batch: ProductBatch) => void
  onRequestDelete: (batchId: string) => void
  onCancelDelete: () => void
  onConfirmDelete: (batchId: string) => Promise<void>
}

// Nhóm nút thao tác cho từng dòng lô hàng (xem QR, sửa tồn kho, xác nhận xóa lô)
export function BatchRowActions({
  batch,
  isConfirming,
  isMutating,
  onOpenQr,
  onOpenEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: BatchRowActionsProps) {
  const canDelete = batch.remainingQty === batch.initialQty

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 @[48rem]:justify-center">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onOpenQr(batch)}
        className="gap-1"
      >
        <QrCodeIcon className="size-3.5" />
        <span>QR</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={batch.hasTransactions && batch.remainingQty === 0}
        onClick={() => onOpenEdit(batch)}
        className="gap-1"
      >
        <PencilIcon className="size-3.5" />
        <span>Sửa tồn</span>
      </Button>

      {isConfirming ? (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isMutating}
            onClick={() => void onConfirmDelete(batch.id)}
          >
            Xác nhận
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancelDelete}
          >
            Hủy
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canDelete || isMutating}
          title={
            canDelete
              ? 'Xóa lô nhập sai'
              : 'Chỉ xóa được lô chưa phát sinh xuất bán'
          }
          onClick={() => onRequestDelete(batch.id)}
          className="gap-1 text-destructive hover:text-destructive"
        >
          <Trash2Icon className="size-3.5" />
          <span>Xóa</span>
        </Button>
      )}
    </div>
  )
}

