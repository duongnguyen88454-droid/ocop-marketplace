import type { ReactNode } from 'react'

import { ApprovalDialogLoading } from '@/components/approval'
import { Dialog, DialogContent } from '@/components/ui/dialog'

interface ProductDialogShellProps {
  open: boolean
  isLoading?: boolean
  loadingTitle?: string
  isSubmitting: boolean
  onClose: () => void
  children: ReactNode
}

// Vỏ Dialog chuẩn (sm:max-w-3xl, chặn đóng khi đang submit, tự hiện loading) dùng chung cho cả 3 popup sản phẩm
export function ProductDialogShell({
  open,
  isLoading = false,
  loadingTitle = 'Đang tải thông tin sản phẩm...',
  isSubmitting,
  onClose,
  children,
}: ProductDialogShellProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) onClose()
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        {isLoading ? (
          <ApprovalDialogLoading title={loadingTitle} />
        ) : (
          open && children
        )}
      </DialogContent>
    </Dialog>
  )
}

