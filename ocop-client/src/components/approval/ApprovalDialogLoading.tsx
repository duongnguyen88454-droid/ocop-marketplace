import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

export interface ApprovalDialogLoadingProps {
  title: string
}

// Trạng thái đang tải dùng chung bên trong các popup chi tiết
export function ApprovalDialogLoading({ title }: ApprovalDialogLoadingProps) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-2.5 text-center">
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Vui lòng chờ trong giây lát</DialogDescription>
      </DialogHeader>
      <Spinner className="size-6 text-primary" />
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  )
}

