import { useState } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { TablePagination } from '@/components/data-table'
import { Card, CardContent } from '@/components/ui/card'

import { useAdminEmailCampaignsList } from '../../../hooks/useAdminEmailCampaignsList'
import type { AdminEmailCampaignItem } from '../../../types/emailCampaign.types'
import { CancelEmailCampaignDialog } from './CancelEmailCampaignDialog'
import { EmailCampaignFilterBar } from './EmailCampaignFilterBar'
import { EmailCampaignRecipientsDialog } from './EmailCampaignRecipientsDialog'
import { EmailCampaignStatsBar } from './EmailCampaignStatsBar'
import { EmailCampaignTable } from './EmailCampaignTable'
import { LaunchEmailCampaignDialog } from './LaunchEmailCampaignDialog'
import { SendTestEmailDialog } from './SendTestEmailDialog'

// Khối điều phối trang Danh sách Chiến dịch Email theo mùa (/admin/marketing/email-campaigns)
export function AdminEmailCampaignsView() {
  const navigate = useNavigate()
  const {
    campaigns,
    stats,
    total,
    page,
    limit,
    tabFilter,
    searchKeyword,
    isLoading,
    isSubmitting,
    isFiltered,
    setPage,
    setTabFilter,
    setSearchKeyword,
    resetFilters,
    deleteDraft,
    sendTest,
    launchCampaign,
    cancelCampaign,
  } = useAdminEmailCampaignsList()

  const [testTarget, setTestTarget] = useState<AdminEmailCampaignItem | null>(
    null,
  )
  const [launchTarget, setLaunchTarget] =
    useState<AdminEmailCampaignItem | null>(null)
  const [cancelTarget, setCancelTarget] =
    useState<AdminEmailCampaignItem | null>(null)
  const [logTarget, setLogTarget] = useState<AdminEmailCampaignItem | null>(
    null,
  )

  const handleCreateClick = () => {
    void navigate('/admin/marketing/email-campaigns/new')
  }

  const handleEdit = (campaign: AdminEmailCampaignItem) => {
    void navigate(`/admin/marketing/email-campaigns/${campaign.id}/edit`)
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-4">
          <header className="flex flex-col gap-2">
            <Link
              to="/admin/marketing"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Quay lại Quảng bá sản phẩm</span>
            </Link>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Chiến dịch Email theo mùa
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Soạn, gửi thử và phát hành email giới thiệu đặc sản OCOP theo
                mùa vụ tới danh sách Buyer.
              </p>
            </div>
          </header>

          <EmailCampaignStatsBar stats={stats} />

          <section className="flex flex-1 flex-col">
            <EmailCampaignFilterBar
              totalCount={stats.total}
              tabFilter={tabFilter}
              searchKeyword={searchKeyword}
              onTabChange={setTabFilter}
              onSearchChange={setSearchKeyword}
              onCreateClick={handleCreateClick}
            />

            <EmailCampaignTable
              campaigns={campaigns}
              isLoading={isLoading}
              isFiltered={isFiltered}
              onResetFilters={resetFilters}
              onCreateClick={handleCreateClick}
              onEdit={handleEdit}
              onSendTest={setTestTarget}
              onLaunch={setLaunchTarget}
              onCancel={setCancelTarget}
              onDelete={deleteDraft}
              onViewRecipients={setLogTarget}
            />
          </section>
        </CardContent>

        {!isLoading && total > 0 && (
          <TablePagination
            page={page}
            limit={limit}
            total={total}
            itemLabel="chiến dịch email"
            onPageChange={setPage}
          />
        )}
      </Card>

      <SendTestEmailDialog
        campaign={testTarget}
        isSubmitting={isSubmitting}
        onClose={() => setTestTarget(null)}
        onSubmit={sendTest}
      />
      <LaunchEmailCampaignDialog
        campaign={launchTarget}
        isSubmitting={isSubmitting}
        onClose={() => setLaunchTarget(null)}
        onSubmit={launchCampaign}
      />
      <CancelEmailCampaignDialog
        campaign={cancelTarget}
        isSubmitting={isSubmitting}
        onClose={() => setCancelTarget(null)}
        onSubmit={cancelCampaign}
      />
      <EmailCampaignRecipientsDialog
        campaign={logTarget}
        onClose={() => setLogTarget(null)}
      />
    </div>
  )
}

