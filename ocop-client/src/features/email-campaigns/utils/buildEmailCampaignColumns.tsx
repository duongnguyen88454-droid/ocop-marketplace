import type { ColumnDef } from '@tanstack/react-table'

import type { ResponsiveColumnMeta } from '@/components/data-table'

import { EmailCampaignRowActions } from '../components/admin/campaign-list/EmailCampaignRowActions'
import { EmailCampaignStatusBadge } from '../components/shared/EmailCampaignStatusBadge'
import type { AdminEmailCampaignItem } from '../types/emailCampaign.types'
import { formatDateTimeVn } from './emailCampaignMeta'

interface BuildEmailCampaignColumnsParams {
  onEdit: (campaign: AdminEmailCampaignItem) => void
  onSendTest: (campaign: AdminEmailCampaignItem) => void
  onLaunch: (campaign: AdminEmailCampaignItem) => void
  onCancel: (campaign: AdminEmailCampaignItem) => void
  onDelete: (campaign: AdminEmailCampaignItem) => void
  onViewRecipients: (campaign: AdminEmailCampaignItem) => void
}

// Cấu hình 5 cột cân đối cho bảng Danh sách Chiến dịch Email bên Admin
export function buildEmailCampaignColumns({
  onEdit,
  onSendTest,
  onLaunch,
  onCancel,
  onDelete,
  onViewRecipients,
}: BuildEmailCampaignColumnsParams): ColumnDef<AdminEmailCampaignItem>[] {
  return [
    {
      id: 'campaign',
      header: 'Chiến dịch & Bộ sưu tập',
      meta: {
        headerClassName: 'w-[38%] text-left',
        cellClassName: 'text-left @[48rem]:whitespace-normal',
        mobileLabel: 'Chiến dịch',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="flex items-center gap-3">
            {item.bannerUrl && (
              <img
                src={item.bannerUrl}
                alt={item.subject}
                loading="lazy"
                className="h-10 w-16 shrink-0 rounded-lg object-cover ring-1 ring-border/40"
              />
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <p className="line-clamp-1 text-sm font-semibold text-foreground">
                {item.subject}
              </p>
              {item.collection ? (
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                    {item.collection.seasonTag}
                  </span>
                  <span className="line-clamp-1">{item.collection.title}</span>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Chưa gắn Bộ sưu tập
                </p>
              )}
            </div>
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[13%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Trạng thái',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="flex flex-col items-center gap-1">
          <EmailCampaignStatusBadge status={row.original.status} />
          {row.original.cancelReason && (
            <span
              title={row.original.cancelReason}
              className="max-w-32 truncate text-[11px] text-destructive"
            >
              {row.original.cancelReason}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'progress',
      header: 'Tiến độ gửi',
      meta: {
        headerClassName: 'w-[12%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Tiến độ',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const { sentCount, failedCount, totalRecipients } = row.original
        if (totalRecipients === 0) {
          return <span className="text-xs text-muted-foreground">Chưa gửi</span>
        }
        return (
          <div className="text-xs tabular-nums">
            <span className="font-semibold text-primary">{sentCount}</span>
            <span className="text-muted-foreground"> / {totalRecipients}</span>
            {failedCount > 0 && (
              <p className="text-[11px] text-destructive">
                {failedCount} lỗi
              </p>
            )}
          </div>
        )
      },
    },
    {
      id: 'schedule',
      header: 'Lịch gửi',
      meta: {
        headerClassName: 'w-[15%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Lịch gửi',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const { scheduledAt, sentAt } = row.original
        const displayTime = sentAt
          ? formatDateTimeVn(sentAt)
          : scheduledAt
            ? formatDateTimeVn(scheduledAt)
            : 'Chưa đặt lịch'
        return (
          <span className="text-xs text-muted-foreground tabular-nums">
            {displayTime}
          </span>
        )
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-[22%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Thao tác',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <EmailCampaignRowActions
          campaign={row.original}
          onEdit={onEdit}
          onSendTest={onSendTest}
          onLaunch={onLaunch}
          onCancel={onCancel}
          onDelete={onDelete}
          onViewRecipients={onViewRecipients}
        />
      ),
    },
  ]
}
