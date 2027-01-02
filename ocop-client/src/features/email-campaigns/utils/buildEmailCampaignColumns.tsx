import type { ColumnDef } from '@tanstack/react-table'
import { SparklesIcon } from 'lucide-react'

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

// Cấu hình 5 cột bảng Danh sách Chiến dịch Email bên Admin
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
        headerClassName: 'w-[34%] text-left',
        cellClassName: 'text-left @[48rem]:whitespace-normal',
        mobileLabel: 'Chiến dịch',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const item = row.original
        return (
          <div className="min-w-0 space-y-1">
            <p className="line-clamp-1 text-sm font-semibold text-foreground">
              {item.subject}
            </p>
            {item.collection ? (
              <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <SparklesIcon className="size-3.5 shrink-0 text-primary" />
                <span className="line-clamp-1">
                  {item.collection.title} ({item.collection.seasonTag})
                </span>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Chiến dịch độc lập (chưa gắn Bộ sưu tập)
              </p>
            )}
          </div>
        )
      },
    },
    {
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-[14%] text-center',
        cellClassName: '@[48rem]:text-center @[48rem]:whitespace-nowrap',
        mobileLabel: 'Trạng thái',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => (
        <div className="flex flex-col items-center gap-1">
          <EmailCampaignStatusBadge status={row.original.status} />
          {row.original.cancelReason && (
            <span
              title={row.original.cancelReason}
              className="max-w-36 truncate text-[11px] text-destructive"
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
        headerClassName: 'w-[14%] text-center',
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
        headerClassName: 'w-[16%] text-left',
        cellClassName: 'text-left @[48rem]:whitespace-nowrap',
        mobileLabel: 'Lịch gửi',
      } satisfies ResponsiveColumnMeta,
      cell: ({ row }) => {
        const { scheduledAt, sentAt } = row.original
        const displayTime = sentAt
          ? `Đã gửi: ${formatDateTimeVn(sentAt)}`
          : scheduledAt
            ? `Hẹn: ${formatDateTimeVn(scheduledAt)}`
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
        headerClassName: 'w-[22%] text-right',
        cellClassName: '@[48rem]:text-right @[48rem]:whitespace-nowrap',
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

