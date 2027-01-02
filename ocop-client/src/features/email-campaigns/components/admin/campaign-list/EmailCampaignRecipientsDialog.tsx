import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { ListRowsSkeleton } from '@/components/skeletons'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/utils'

import { getEmailCampaignRecipients } from '../../../api/emailCampaignsApi'
import type {
  AdminEmailCampaignItem,
  EmailCampaignRecipientItem,
} from '../../../types/emailCampaign.types'
import {
  EMAIL_RECIPIENT_STATUS_META,
  formatDateTimeVn,
} from '../../../utils/emailCampaignMeta'

interface EmailCampaignRecipientsDialogProps {
  campaign: AdminEmailCampaignItem | null
  onClose: () => void
}

// Popup xem lịch sử & trạng thái gửi email từng Buyer của 1 chiến dịch
export function EmailCampaignRecipientsDialog({
  campaign,
  onClose,
}: EmailCampaignRecipientsDialogProps) {
  const [items, setItems] = useState<EmailCampaignRecipientItem[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!campaign) return
    let cancelled = false

    const loadRecipients = async () => {
      setIsLoading(true)
      try {
        const res = await getEmailCampaignRecipients(campaign.id, {
          page,
          limit: 10,
        })
        if (cancelled) return
        setItems(res.items)
        setTotal(res.total)
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải danh sách người nhận.'),
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadRecipients()
    return () => {
      cancelled = true
    }
  }, [campaign, page])

  const totalPages = Math.max(1, Math.ceil(total / 10))
  const recipientRows = items.map((item) => {
    const meta = EMAIL_RECIPIENT_STATUS_META[item.status]
    return (
      <div
        key={item.id}
        className="flex flex-col gap-1 border-b border-border/50 py-2.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {item.recipientName}
          </p>
          <p className="truncate text-xs text-muted-foreground">{item.email}</p>
          {item.errorMessage && (
            <p className="mt-0.5 text-xs text-destructive">
              {item.errorMessage}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatDateTimeVn(item.sentAt)}
          </span>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              meta.badgeClass,
            )}
          >
            {meta.label}
          </span>
        </div>
      </div>
    )
  })

  return (
    <Dialog
      open={Boolean(campaign)}
      onOpenChange={(open) => {
        if (!open) {
          setPage(1)
          onClose()
        }
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Log gửi email tới Buyer</DialogTitle>
          <DialogDescription>
            {campaign?.subject} — Đã gửi {campaign?.sentCount ?? 0} /{' '}
            {campaign?.totalRecipients ?? 0}
            {campaign && campaign.failedCount > 0
              ? ` (${campaign.failedCount} lỗi)`
              : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-96 overflow-y-auto pr-1">
          {isLoading ? (
            <ListRowsSkeleton rows={4} />
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Chưa có dữ liệu người nhận.
            </p>
          ) : (
            <div>{recipientRows}</div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border/50 pt-3 text-xs text-muted-foreground">
            <span>
              Trang {page} / {totalPages} ({total} Buyer)
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((p) => p - 1)}
              >
                Trước
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={page >= totalPages || isLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Sau
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
