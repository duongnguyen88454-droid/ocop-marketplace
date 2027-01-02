import { useState, type FormEvent } from 'react'
import { SendIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'

import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'

interface SendTestEmailDialogProps {
  campaign: AdminEmailCampaignItem | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (campaignId: string, toEmail: string) => Promise<boolean>
}

// Popup nhập địa chỉ email muốn gửi và bấm gửi thử ngay chiến dịch email
export function SendTestEmailDialog({
  campaign,
  isSubmitting,
  onClose,
  onSubmit,
}: SendTestEmailDialogProps) {
  const [toEmail, setToEmail] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!campaign || !toEmail.trim()) return
    const ok = await onSubmit(campaign.id, toEmail.trim())
    if (ok) {
      setToEmail('')
      onClose()
    }
  }

  return (
    <Dialog open={Boolean(campaign)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gửi email chiến dịch</DialogTitle>
          <DialogDescription>
            Nhập địa chỉ email muốn nhận thư cho chiến dịch{' '}
            <span className="font-medium text-foreground">
              {campaign?.subject}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="send-test-email-input">Địa chỉ email nhận</Label>
            <Input
              id="send-test-email-input"
              type="email"
              required
              autoFocus
              disabled={isSubmitting}
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              placeholder="vi-du@gmail.com"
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
              Đóng
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !toEmail.trim()}
              className="rounded-xl"
            >
              {isSubmitting ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SendIcon className="size-4" />
              )}
              <span>{isSubmitting ? 'Đang gửi...' : 'Gửi email'}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

