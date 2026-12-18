import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatDateTime } from '@/utils'

import type {
  CertificateDetailBodyProps,
  CertificateDetailDialogProps,
} from '../../../../types/producer.types'
import { CertificateDetailActions } from './CertificateDetailActions'
import { CertificateDetailInfo } from './CertificateDetailInfo'
import { CertificateImagePreview } from './CertificateImagePreview'
import { CertificateRejectSection } from './CertificateRejectSection'

function CertificateDetailBody({
  certificate,
  onApprove,
  onReject,
}: CertificateDetailBodyProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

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
        </div>
        <DialogDescription>
          Ngày gửi chứng nhận: {formatDateTime(certificate.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1">
        <CertificateDetailInfo certificate={certificate} />

        <Separator />

        <CertificateImagePreview
          productName={certificate.productName}
          certFileUrl={certificate.certFileUrl}
        />

        <CertificateRejectSection
          isRejected={certificate.status === 'REJECTED'}
          existingRejectReason={certificate.rejectReason}
          isRejecting={isPending && isRejecting}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
        />
      </div>

      {isPending && (
        <CertificateDetailActions
          isRejecting={isRejecting}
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

// Popup chi tiết chứng nhận OCOP: quản lý trạng thái mở/đóng, header và ghép các phần nội dung con
export function CertificateDetailDialog({
  certificate,
  onClose,
  onApprove,
  onReject,
}: CertificateDetailDialogProps) {
  return (
    <Dialog
      open={certificate !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {certificate && (
          <CertificateDetailBody
            key={certificate.id}
            certificate={certificate}
            onApprove={onApprove}
            onReject={onReject}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

