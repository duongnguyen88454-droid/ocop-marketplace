import { useState } from 'react'

import {
  ApprovalDialogActions,
  ApprovalDialogLoading,
  ApprovalDocumentPreview,
  ApprovalRejectSection,
} from '@/components/approval'
import { Badge } from '@/components/ui/badge'
import { CollapsibleSection } from '@/components/ui/collapsible-section'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { APPROVAL_STATUS_BADGE_MAP, formatDateTime } from '@/utils'

import type {
  CertificateDetailBodyProps,
  CertificateDetailDialogProps,
} from '../../../../types/producer.types'
import { CertificateDetailInfo } from './CertificateDetailInfo'
import { CertificateProductOverview } from './CertificateProductOverview'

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
  const tiers = certificate.productTiers ?? []

  const tierItems = tiers.map((tier, index) => (
    <div
      key={`${tier.minQuantity}-${index}`}
      className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
    >
      <span className="text-muted-foreground">
        Từ <strong className="text-foreground">{tier.minQuantity}</strong> sản
        phẩm{index === 0 ? ' (MOQ)' : ''}
      </span>
      <span className="font-semibold text-primary">
        {tier.unitPrice.toLocaleString('vi-VN')} đ
      </span>
    </div>
  ))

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
          <DialogTitle className="text-lg">
            {certificate.productName}
          </DialogTitle>
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </div>
        <DialogDescription>
          Ngày gửi chứng nhận: {formatDateTime(certificate.createdAt)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex max-h-[68vh] flex-col gap-3.5 overflow-y-auto pr-1">
        <CollapsibleSection title="Thông tin sản phẩm" defaultOpen>
          <CertificateProductOverview certificate={certificate} />
        </CollapsibleSection>

        <CollapsibleSection title="Thông tin chứng nhận OCOP">
          <div className="flex flex-col gap-3">
            <CertificateDetailInfo certificate={certificate} />
            <ApprovalDocumentPreview
              title="Giấy chứng nhận OCOP"
              imageUrl={certificate.certFileUrl}
              alt={`Giấy chứng nhận OCOP ${certificate.productName}`}
              emptyText="Không có ảnh giấy chứng nhận OCOP"
            />
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Bảng giá bán sỉ bậc thang">
          {tiers.length > 0 ? (
            <div className="flex flex-col gap-2">{tierItems}</div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Chưa có bảng giá bán sỉ.
            </p>
          )}
        </CollapsibleSection>

        <ApprovalRejectSection
          inputId="cert-reject-reason"
          label="Lý do từ chối"
          placeholder="Nhập lý do từ chối (ví dụ: Tên sản phẩm chưa đúng quy chuẩn, giá sỉ chưa hợp lý, ảnh OCOP bị mờ...)"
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

// Popup chi tiết chứng nhận OCOP: mở ngay tại 0ms kèm spinner tải dữ liệu, bố cục 3 mục Collapsible đồng bộ với Seller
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
      <DialogContent className="sm:max-w-3xl">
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
