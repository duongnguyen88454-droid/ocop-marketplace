import { useState, type FormEvent } from 'react'
import { CalendarClockIcon, RocketIcon } from 'lucide-react'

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
import { cn } from '@/lib/utils'

import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'
import { validateScheduledAtLocal } from '../../../utils/emailCampaignForm.util'
import {
  formatDateTimeVn,
  toDatetimeLocalValue,
} from '../../../utils/emailCampaignMeta'

interface LaunchEmailCampaignDialogProps {
  campaign: AdminEmailCampaignItem | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (campaignId: string, scheduledAt?: string) => Promise<boolean>
}

// Popup chọn chế độ phát hành: Gửi ngay hoặc Hẹn giờ tự động gửi tới tất cả Buyer
export function LaunchEmailCampaignDialog({
  campaign,
  isSubmitting,
  onClose,
  onSubmit,
}: LaunchEmailCampaignDialogProps) {
  const [mode, setMode] = useState<'NOW' | 'SCHEDULE'>('NOW')
  const [scheduledAtLocal, setScheduledAtLocal] = useState('')
  const [scheduleError, setScheduleError] = useState<string | null>(null)

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
      return
    }
    if (campaign) {
      const preset =
        campaign.scheduledAt ??
        (campaign.collection &&
        new Date(campaign.collection.startDate).getTime() > Date.now()
          ? campaign.collection.startDate
          : null)
      setScheduledAtLocal(toDatetimeLocalValue(preset))
      setMode(campaign.status === 'SCHEDULED' ? 'SCHEDULE' : 'NOW')
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!campaign) return
    let iso: string | undefined
    if (mode === 'SCHEDULE') {
      const check = validateScheduledAtLocal(scheduledAtLocal)
      if (check.error || !check.iso) {
        setScheduleError(check.error)
        return
      }
      iso = check.iso
    }
    setScheduleError(null)
    const ok = await onSubmit(campaign.id, iso)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(campaign)} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Phát hành chiến dịch email</DialogTitle>
          <DialogDescription>
            Gửi chiến dịch tới toàn bộ Buyer đang hoạt động và đồng ý nhận tin
            mùa vụ.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('NOW')}
              className={cn(
                'flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 text-left text-xs transition-colors',
                mode === 'NOW'
                  ? 'border-primary bg-primary/5 text-foreground'
                  : 'border-border/70 text-muted-foreground hover:bg-muted/40',
              )}
            >
              <RocketIcon className="size-4 text-primary" />
              <span className="font-semibold text-foreground">Gửi ngay</span>
              <span>Phát hành tức thì theo lô 20 mail</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('SCHEDULE')}
              className={cn(
                'flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 text-left text-xs transition-colors',
                mode === 'SCHEDULE'
                  ? 'border-primary bg-primary/5 text-foreground'
                  : 'border-border/70 text-muted-foreground hover:bg-muted/40',
              )}
            >
              <CalendarClockIcon className="size-4 text-sky-600" />
              <span className="font-semibold text-foreground">Hẹn giờ gửi</span>
              <span>Tự động gửi đúng thời điểm</span>
            </button>
          </div>

          {mode === 'SCHEDULE' && (
            <div className="space-y-2">
              <Label htmlFor="launch-schedule-input">Thời điểm gửi</Label>
              <Input
                id="launch-schedule-input"
                type="datetime-local"
                required
                disabled={isSubmitting}
                aria-invalid={Boolean(scheduleError)}
                value={scheduledAtLocal}
                onChange={(e) => {
                  setScheduledAtLocal(e.target.value)
                  setScheduleError(null)
                }}
                className="rounded-xl"
              />
              {scheduleError && (
                <p className="text-xs text-destructive">{scheduleError}</p>
              )}
              {campaign?.collection && (
                <p className="text-xs text-muted-foreground">
                  Khung mở bán Bộ sưu tập:{' '}
                  {formatDateTimeVn(campaign.collection.startDate)} –{' '}
                  {formatDateTimeVn(campaign.collection.endDate)}
                </p>
              )}
            </div>
          )}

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
              disabled={
                isSubmitting || (mode === 'SCHEDULE' && !scheduledAtLocal)
              }
              className="rounded-xl"
            >
              {isSubmitting && <Spinner data-icon="inline-start" />}
              <span>
                {mode === 'NOW' ? 'Xác nhận gửi ngay' : 'Lưu lịch hẹn gửi'}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

