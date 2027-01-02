import { useMemo } from 'react'

import { ResponsiveDataTable } from '@/components/data-table'
import { ListRowsSkeleton } from '@/components/skeletons'

import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'
import { buildEmailCampaignColumns } from '../../../utils/buildEmailCampaignColumns'
import { EmailCampaignEmptyState } from './EmailCampaignEmptyState'

interface EmailCampaignTableProps {
  campaigns: AdminEmailCampaignItem[]
  isLoading: boolean
  isFiltered: boolean
  onResetFilters: () => void
  onCreateClick: () => void
  onEdit: (campaign: AdminEmailCampaignItem) => void
  onSendTest: (campaign: AdminEmailCampaignItem) => void
  onLaunch: (campaign: AdminEmailCampaignItem) => void
  onCancel: (campaign: AdminEmailCampaignItem) => void
  onDelete: (campaign: AdminEmailCampaignItem) => void
  onViewRecipients: (campaign: AdminEmailCampaignItem) => void
}

// Bảng danh sách Chiến dịch Email kèm Skeleton loading và EmptyState tách riêng
export function EmailCampaignTable({
  campaigns,
  isLoading,
  isFiltered,
  onResetFilters,
  onCreateClick,
  onEdit,
  onSendTest,
  onLaunch,
  onCancel,
  onDelete,
  onViewRecipients,
}: EmailCampaignTableProps) {
  const columns = useMemo(
    () =>
      buildEmailCampaignColumns({
        onEdit,
        onSendTest,
        onLaunch,
        onCancel,
        onDelete,
        onViewRecipients,
      }),
    [onCancel, onDelete, onEdit, onLaunch, onSendTest, onViewRecipients],
  )

  if (isLoading) {
    return (
      <div className="p-5">
        <ListRowsSkeleton rows={5} />
      </div>
    )
  }

  if (campaigns.length === 0) {
    return (
      <EmailCampaignEmptyState
        isFiltered={isFiltered}
        onResetFilters={onResetFilters}
        onCreateClick={onCreateClick}
      />
    )
  }

  return (
    <div className="flex-1 pt-2">
      <ResponsiveDataTable
        columns={columns}
        data={campaigns}
        getRowId={(item) => item.id}
      />
    </div>
  )
}

