import { cn } from '@/lib/utils'

import type { EmailCampaignStatus } from '../../types/emailCampaign.types'
import { EMAIL_CAMPAIGN_STATUS_META } from '../../utils/emailCampaignMeta'

interface EmailCampaignStatusBadgeProps {
  status: EmailCampaignStatus
}

// Nhãn trạng thái dùng chung cho 5 giai đoạn vòng đời chiến dịch email
export function EmailCampaignStatusBadge({
  status,
}: EmailCampaignStatusBadgeProps) {
  const meta = EMAIL_CAMPAIGN_STATUS_META[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        meta.badgeClass,
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dotClass)} />
      <span>{meta.label}</span>
    </span>
  )
}

