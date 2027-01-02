import type { FormEvent } from 'react'
import { AlertTriangleIcon, ArrowRightIcon, ShieldAlertIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { useOpenDisputeDialog } from '../../hooks/buyer/useOpenDisputeDialog'
import type { OpenDisputePayload } from '../../types/dispute.types'
import { DisputeImagePicker } from './DisputeImagePicker'

interface OpenDisputeDialogProps {
  subOrderId: string
  orderCode: string
  batchCodes: string[]
  onSubmitted?: (payload: OpenDisputePayload) => void
}

const NO_BATCH_VALUE = '__NONE__'

// Nút và popup mở khiếu nại ODR cho Buyer trên đơn con đã giao (nối API thật)
export function OpenDisputeDialog({
  subOrderId,
  orderCode,
  batchCodes,
  onSubmitted,
}: OpenDisputeDialogProps) {
  const {
    open,
    submitted,
    reason,
    batchCode,
    evidenceFiles,
    chatFiles,
    error,
    pending,
    stepLabel,
    setReason,
    setBatchCode,
    openDialog,
    closeDialog,
    addEvidenceFiles,
    addChatFiles,
    removeEvidenceFile,
    removeChatFile,
    submit,
  } = useOpenDisputeDialog(subOrderId, onSubmitted)

  if (submitted) {
    return (
      <Link
        to="/disputes"
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-amber-50 px-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
      >
        <span>Đã gửi khiếu nại · Theo dõi</span>
        <ArrowRightIcon className="size-3.5" />
      </Link>
    )
  }

  const uniqueBatchCodes = [...new Set(batchCodes.filter(Boolean))]
  const batchSelectItems = uniqueBatchCodes.map((code) => (
    <SelectItem key={code} value={code}>
      Lô {code}
    </SelectItem>
  ))

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-50 px-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
      >
        <AlertTriangleIcon className="size-3.5" />
        <span>Khiếu nại</span>
      </button>

      <Dialog open={open} onOpenChange={(next) => !next && closeDialog()}>
        <DialogContent
          showCloseButton={!pending}
          className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"
        >
          <DialogHeader>
            <DialogTitle>Gửi khiếu nại đơn hàng #{orderCode}</DialogTitle>
            <DialogDescription>
              Hồ sơ cần gửi trong vòng 48 giờ sau khi giao hàng và trước khi bấm
              Xác nhận đã nhận.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 p-3 text-xs leading-relaxed text-amber-900">
              <ShieldAlertIcon className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <p>
                Khi gửi khiếu nại, hệ thống sẽ <strong>tạm khóa tiền ký quỹ (Escrow)</strong>{' '}
                của đơn con này cho đến khi Quản trị viên kiểm tra minh chứng và
                ra phán quyết.
              </p>
            </div>

            <Field>
              <FieldLabel htmlFor={`dispute-reason-${subOrderId}`}>
                Lý do khiếu nại *
              </FieldLabel>
              <Textarea
                id={`dispute-reason-${subOrderId}`}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={pending}
                placeholder="Mô tả rõ tình trạng hàng thiếu, hư hỏng, sai quy cách hoặc nội dung chưa thống nhất với HTX..."
                rows={3}
                maxLength={2000}
              />
            </Field>

            <DisputeImagePicker
              id={`dispute-evidence-${subOrderId}`}
              label="Ảnh minh chứng sản phẩm"
              helperText="Chọn 1–5 ảnh chụp thực tế kiện hàng, tem nhãn hoặc lỗi sản phẩm (JPG, PNG, WEBP, GIF ≤ 5 MB)."
              files={evidenceFiles}
              disabled={pending}
              onAddFiles={addEvidenceFiles}
              onRemoveFile={removeEvidenceFile}
            />

            <DisputeImagePicker
              id={`dispute-chats-${subOrderId}`}
              label="Ảnh chụp trao đổi với HTX"
              helperText="Chọn 1–5 ảnh chụp lịch sử nhắn tin / trao đổi thương lượng với HTX (không trùng ảnh nhóm trên)."
              files={chatFiles}
              disabled={pending}
              onAddFiles={addChatFiles}
              onRemoveFile={removeChatFile}
            />

            {uniqueBatchCodes.length > 0 && (
              <Field>
                <FieldLabel htmlFor={`dispute-batch-${subOrderId}`}>
                  Mã lô hàng liên quan (tùy chọn)
                </FieldLabel>
                <Select
                  value={batchCode || NO_BATCH_VALUE}
                  onValueChange={(value) =>
                    setBatchCode(
                      !value || value === NO_BATCH_VALUE ? '' : value,
                    )
                  }
                  disabled={pending}
                >
                  <SelectTrigger
                    id={`dispute-batch-${subOrderId}`}
                    className="h-10 w-full bg-background"
                  >
                    <SelectValue placeholder="Không chọn lô">
                      {batchCode ? `Lô ${batchCode}` : 'Không chọn lô'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent align="start" alignItemWithTrigger={false}>
                    <SelectGroup>
                      <SelectItem value={NO_BATCH_VALUE}>
                        Không chọn lô
                      </SelectItem>
                      {batchSelectItems}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}

            {error && <FieldError>{error}</FieldError>}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                disabled={pending}
              >
                Đóng
              </Button>
              <Button type="submit" disabled={pending}>
                {stepLabel ?? 'Gửi khiếu nại'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
