import { useState } from 'react'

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
import { CooperativeDetailActions } from './CooperativeDetailActions'
import { CooperativeDetailInfo } from './CooperativeDetailInfo'
import { CooperativeLicensePreview } from './CooperativeLicensePreview'
import { CooperativeRejectSection } from './CooperativeRejectSection'

function CooperativeDetailBody({
  cooperative,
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

        <CooperativeLicensePreview
          cooperativeName={cooperative.cooperativeName}
          businessLicenseUrl={cooperative.businessLicenseUrl}
        />

        <CooperativeRejectSection
          isRejected={cooperative.approvalStatus === 'REJECTED'}
          existingRejectReason={cooperative.rejectReason}
          isRejecting={isPending && isRejecting}
          rejectReason={rejectReason}
          onRejectReasonChange={setRejectReason}
        />
      </div>

      {isPending && (
        <CooperativeDetailActions
          isRejecting={isRejecting}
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

// Popup chi tiết hồ sơ HTX: quản lý trạng thái mở/đóng, header và ghép các phần nội dung con
export function CooperativeDetailDialog({
  cooperative,
  onClose,
  onApprove,
  onReject,
}: CooperativeDetailDialogProps) {
  return (
    <Dialog
      open={cooperative !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        {cooperative && (
          <CooperativeDetailBody
            key={cooperative.coopId}
            cooperative={cooperative}
            onApprove={onApprove}
            onReject={onReject}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

