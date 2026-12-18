import { useState } from 'react'

import {
  ApprovalDialogActions,
  ApprovalDialogLoading,
  ApprovalDocumentPreview,
  ApprovalRejectSection,
} from '@/components/approval'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { APPROVAL_STATUS_BADGE_MAP, formatDateTime } from '@/utils'

import type {
  CooperativeDetailBodyProps,
  CooperativeDetailDialogProps,
} from '../../../../types/producer.types'
import { CooperativeDetailInfo } from './CooperativeDetailInfo'

function CooperativeDetailBody({
  cooperative,
  isSubmitting,
  onApprove,
  onReject,
}: CooperativeDetailBodyProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const statusBadge = APPROVAL_STATUS_BADGE_MAP[cooperative.approvalStatus]
  const isPending = cooperative.approvalStatus === 'PENDING'

  const handleCancelReject = () => {
    setIsRejecting(false)
    setRejectReason('')
  }

  const handleConfirmReject = () => {
    onReject(cooperative.coopId, rejectReason)
  }

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2.5 pr-6">
          <DialogTitle className="text-lg">{cooperative.cooperativeName}</DialogTitle>
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </div>
        <DialogDescription>
          Ngày gửi hồ sơ: {formatDateTime(cooperative.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1">
        <CooperativeDetailInfo cooperative={cooperative} />

        <Separator />

        <ApprovalDocumentPreview
          title="Giấy phép kinh doanh"
          imageUrl={cooperative.businessLicenseUrl}
          alt={`Giấy phép kinh doanh ${cooperative.cooperativeName}`}
          emptyText="Không có ảnh giấy phép kinh doanh"
        />

        <ApprovalRejectSection
          inputId="coop-reject-reason"
          label="Lý do từ chối hồ sơ"
          placeholder="Nhập lý do từ chối (ví dụ: Ảnh giấy phép bị mờ, thiếu thông tin...)"
          isRejected={cooperative.approvalStatus === 'REJECTED'}
          existingRejectReason={cooperative.rejectReason}
          isRejecting={isPending && isRejecting}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
        />
      </div>

      {isPending && (
        <ApprovalDialogActions
          approveLabel="Duyệt hồ sơ"
          isRejecting={isRejecting}
          isSubmitting={isSubmitting}
          canConfirmReject={Boolean(rejectReason.trim())}
          onStartReject={() => setIsRejecting(true)}
          onCancelReject={handleCancelReject}
          onConfirmReject={handleConfirmReject}
          onApprove={() => onApprove(cooperative.coopId)}
        />
      )}
    </>
  )
}

// Popup chi tiết hồ sơ HTX: mở ngay tại 0ms kèm spinner tải dữ liệu, sau đó ghép các phần nội dung con
export function CooperativeDetailDialog({
  open,
  isLoading,
  isSubmitting,
  cooperative,
  onClose,
  onApprove,
  onReject,
}: CooperativeDetailDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {isLoading || !cooperative ? (
          <ApprovalDialogLoading title="Đang tải chi tiết hồ sơ HTX..." />
        ) : (
          <CooperativeDetailBody
            key={cooperative.coopId}
            cooperative={cooperative}
            isSubmitting={isSubmitting}
            onApprove={onApprove}
            onReject={onReject}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
