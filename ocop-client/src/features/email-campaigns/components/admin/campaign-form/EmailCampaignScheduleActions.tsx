import { CalendarClockIcon, RocketIcon, SaveIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import type { AdminCollectionItem } from '@/features/collections/types/collection.types'

import { toDatetimeLocalValue } from '../../../utils/emailCampaignMeta'

interface EmailCampaignScheduleActionsProps {
  scheduledAtLocal: string
  selectedCollection: AdminCollectionItem | null
  isReadOnly: boolean
  isSaving: boolean
  onScheduledAtChange: (value: string) => void
  onSaveDraft: () => void
  onLaunchNow: () => void
  onLaunchScheduled: () => void
}

// Khối chọn thời gian hẹn gửi và cụm nút Lưu nháp / Hẹn giờ / Gửi ngay tới tất cả Buyer
export function EmailCampaignScheduleActions({
  scheduledAtLocal,
  selectedCollection,
  isReadOnly,
  isSaving,
  onScheduledAtChange,
  onSaveDraft,
  onLaunchNow,
  onLaunchScheduled,
}: EmailCampaignScheduleActionsProps) {
  if (isReadOnly) {
    return (
      <div className="rounded-xl bg-muted/45 px-4 py-3 text-xs text-muted-foreground">
        Chiến dịch đã phát hành hoặc đã hủy nên chỉ xem nội dung, không thể
        chỉnh sửa.
      </div>
    )
  }

  const canUseCollectionStart =
    selectedCollection !== null &&
    selectedCollection.computedStatus !== 'LIVE' &&
    selectedCollection.computedStatus !== 'ENDED' &&
    selectedCollection.computedStatus !== 'DISABLED'

  return (
    <div className="space-y-4 rounded-xl bg-muted/35 p-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="campaign-schedule-input">
            Hẹn giờ tự động gửi (tùy chọn)
          </Label>
          {canUseCollectionStart && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() =>
                onScheduledAtChange(
                  toDatetimeLocalValue(selectedCollection.startDate),
                )
              }
              className="cursor-pointer text-xs font-medium text-primary hover:underline"
            >
              Lấy giờ mở bán Bộ sưu tập
            </button>
          )}
        </div>
        <Input
          id="campaign-schedule-input"
          type="datetime-local"
          disabled={isSaving}
          value={scheduledAtLocal}
          onChange={(e) => onScheduledAtChange(e.target.value)}
          className="rounded-xl bg-card"
        />
        <p className="text-xs text-muted-foreground">
          Chiến dịch phát hành sẽ gửi tới toàn bộ Buyer đang hoạt động và đồng ý
          nhận tin mùa vụ (chia lô 20 mail/lượt).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={onSaveDraft}
          className="rounded-xl"
        >
          <SaveIcon className="size-4" />
          <span>Lưu nháp</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isSaving || !scheduledAtLocal}
          onClick={onLaunchScheduled}
          className="rounded-xl border-sky-500/40 text-sky-700 hover:bg-sky-500/10"
        >
          <CalendarClockIcon className="size-4" />
          <span>Hẹn giờ gửi</span>
        </Button>

        <Button
          type="button"
          disabled={isSaving}
          onClick={onLaunchNow}
          className="rounded-xl"
        >
          {isSaving ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <RocketIcon className="size-4" />
          )}
          <span>Gửi ngay tới Buyer</span>
        </Button>
      </div>
    </div>
  )
}
