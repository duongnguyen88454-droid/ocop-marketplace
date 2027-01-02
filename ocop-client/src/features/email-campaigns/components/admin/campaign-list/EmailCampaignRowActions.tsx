import {
  BanIcon,
  ListChecksIcon,
  MailIcon,
  PencilIcon,
  RocketIcon,
  Trash2Icon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'

interface EmailCampaignRowActionsProps {
  campaign: AdminEmailCampaignItem
  onEdit: (campaign: AdminEmailCampaignItem) => void
  onSendTest: (campaign: AdminEmailCampaignItem) => void
  onLaunch: (campaign: AdminEmailCampaignItem) => void
  onCancel: (campaign: AdminEmailCampaignItem) => void
  onDelete: (campaign: AdminEmailCampaignItem) => void
  onViewRecipients: (campaign: AdminEmailCampaignItem) => void
}

// Cụm nút thao tác gọn cho từng dòng chiến dịch email theo trạng thái vòng đời
export function EmailCampaignRowActions({
  campaign,
  onEdit,
  onSendTest,
  onLaunch,
  onCancel,
  onDelete,
  onViewRecipients,
}: EmailCampaignRowActionsProps) {
  const { status } = campaign
  const canEdit = status === 'DRAFT' || status === 'SCHEDULED'
  const canViewLog = status === 'SENDING' || status === 'COMPLETED'

  return (
    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-lg"
        onClick={() => onSendTest(campaign)}
      >
        <MailIcon className="size-3.5" />
        <span>Gửi email</span>
      </Button>

      {canEdit && (
        <>
          <Button
            type="button"
            size="xs"
            className="rounded-lg"
            onClick={() => onLaunch(campaign)}
          >
            <RocketIcon className="size-3.5" />
            <span>Phát hành</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="rounded-lg"
            onClick={() => onEdit(campaign)}
          >
            <PencilIcon className="size-3.5" />
            <span>Sửa</span>
          </Button>
        </>
      )}

      {status === 'SCHEDULED' && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onCancel(campaign)}
        >
          <BanIcon className="size-3.5" />
          <span>Hủy</span>
        </Button>
      )}

      {status === 'DRAFT' && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(campaign)}
        >
          <Trash2Icon className="size-3.5" />
          <span>Xóa</span>
        </Button>
      )}

      {canViewLog && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="rounded-lg"
          onClick={() => onViewRecipients(campaign)}
        >
          <ListChecksIcon className="size-3.5" />
          <span>Log gửi</span>
        </Button>
      )}
    </div>
  )
}

