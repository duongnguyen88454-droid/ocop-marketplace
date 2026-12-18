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
  CertificateDetailBodyProps,
  CertificateDetailDialogProps,
} from '../../../../types/producer.types'
import { CertificateDetailInfo } from './CertificateDetailInfo'

function CertificateDetailBody({
  certificate,
  isSubmitting,
  onApprove,
  onReject,
}: CertificateDetailBodyProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const statusBadge = APPROVAL_STATUS_BADGE_MAP[certificate.status]
  const isPending = certificate.status === 'PENDING'

  const handleCancelReject = () => {
    setIsRejecting(false)
    setRejectReason('')
  }

  const handleConfirmReject = () => {
    onReject(certificate.id, rejectReason)
  }

  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2.5 pr-6">
          <DialogTitle className="text-lg">{certificate.productName}</DialogTitle>
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </div>
        <DialogDescription>
          Ngày gửi chứng nhận: {formatDateTime(certificate.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1">
        <CertificateDetailInfo certificate={certificate} />

        <Separator />

        <ApprovalDocumentPreview
          title="Giấy chứng nhận OCOP"
          imageUrl={certificate.certFileUrl}
          alt={`Giấy chứng nhận OCOP ${certificate.productName}`}
          emptyText="Không có ảnh giấy chứng nhận OCOP"
        />

        <ApprovalRejectSection
          inputId="cert-reject-reason"
          label="Lý do từ chối chứng nhận"
          placeholder="Nhập lý do từ chối (ví dụ: Chứng nhận hết hạn, số quyết định không khớp...)"
          isRejected={certificate.status === 'REJECTED'}
          existingRejectReason={certificate.rejectReason}
          isRejecting={isPending && isRejecting}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
        />
      </div>

      {isPending && (
        <ApprovalDialogActions
          approveLabel="Duyệt & Mở bán"
          isRejecting={isRejecting}
          isSubmitting={isSubmitting}
          canConfirmReject={Boolean(rejectReason.trim())}
          onStartReject={() => setIsRejecting(true)}
          onCancelReject={handleCancelReject}
          onConfirmReject={handleConfirmReject}
          onApprove={() => onApprove(certificate.id)}
        />
      )}
    </>
  )
}

// Popup chi tiết chứng nhận OCOP: mở ngay tại 0ms kèm spinner tải dữ liệu, sau đó ghép các phần nội dung con
export function CertificateDetailDialog({
  open,
  isLoading,
  isSubmitting,
  certificate,
  onClose,
  onApprove,
  onReject,
}: CertificateDetailDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {isLoading || !certificate ? (
          <ApprovalDialogLoading title="Đang tải chi tiết chứng nhận OCOP..." />
        ) : (
          <CertificateDetailBody
            key={certificate.id}
            certificate={certificate}
            isSubmitting={isSubmitting}
            onApprove={onApprove}
            onReject={onReject}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
