import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'

interface CancelEmailCampaignDialogProps {
  campaign: AdminEmailCampaignItem | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (campaignId: string, reason?: string) => Promise<boolean>
}

// Popup xác nhận hủy lịch hẹn gửi của chiến dịch SCHEDULED
export function CancelEmailCampaignDialog({
  campaign,
  isSubmitting,
  onClose,
  onSubmit,
}: CancelEmailCampaignDialogProps) {
  const [reason, setReason] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!campaign) return
    const ok = await onSubmit(campaign.id, reason.trim() || undefined)
    if (ok) {
      setReason('')
      onClose()
    }
  }

  return (
    <Dialog open={Boolean(campaign)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Hủy lịch gửi chiến dịch email</DialogTitle>
          <DialogDescription>
            Chiến dịch{' '}
            <span className="font-medium text-foreground">
              {campaign?.subject}
            </span>{' '}
            sẽ không tự động gửi tới Buyer nữa.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cancel-reason-input">Lý do hủy (tùy chọn)</Label>
            <Textarea
              id="cancel-reason-input"
              rows={3}
              disabled={isSubmitting}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Dời ngày mở bán Bộ sưu tập mùa vụ..."
              className="rounded-xl"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl"
            >
              Quay lại
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting}
              className="rounded-xl"
            >
              {isSubmitting && <Spinner data-icon="inline-start" />}
              <span>Xác nhận hủy</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

