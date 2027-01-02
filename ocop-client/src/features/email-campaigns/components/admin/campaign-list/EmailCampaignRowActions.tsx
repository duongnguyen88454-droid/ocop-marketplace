import { MoreHorizontalIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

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

// Cụm nút thao tác tối gọn căn giữa cột: tối đa 2 nút chính + menu phụ cho sửa/hủy/xóa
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
    <div className="inline-flex flex-nowrap items-center justify-center gap-1.5">
      {canEdit && (
        <Button
          type="button"
          size="xs"
          className="h-7 shrink-0 rounded-lg px-3 whitespace-nowrap"
          onClick={() => onLaunch(campaign)}
        >
          Phát hành
        </Button>
      )}

      {canViewLog && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="h-7 shrink-0 rounded-lg px-3 whitespace-nowrap"
          onClick={() => onViewRecipients(campaign)}
        >
          Log gửi
        </Button>
      )}

      <Button
        type="button"
        variant="outline"
        size="xs"
        className="h-7 shrink-0 rounded-lg px-3 whitespace-nowrap"
        onClick={() => onSendTest(campaign)}
      >
        Gửi email
      </Button>

      {canEdit && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="xs"
                aria-label="Thao tác khác"
                className="size-7 shrink-0 rounded-lg p-0"
              >
                <MoreHorizontalIcon className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={() => onEdit(campaign)}>
              Chỉnh sửa
            </DropdownMenuItem>
            {status === 'SCHEDULED' && (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onCancel(campaign)}
              >
                Hủy lịch gửi
              </DropdownMenuItem>
            )}
            {status === 'DRAFT' && (
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDelete(campaign)}
              >
                Xóa bản nháp
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
