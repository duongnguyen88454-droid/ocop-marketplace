import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import { useAdminEmailCampaignForm } from '../../../hooks/useAdminEmailCampaignForm'
import { EmailCampaignStatusBadge } from '../../shared/EmailCampaignStatusBadge'
import { EmailCampaignCollectionSection } from './EmailCampaignCollectionSection'
import { EmailCampaignContentFields } from './EmailCampaignContentFields'
import { EmailCampaignLivePreview } from './EmailCampaignLivePreview'
import { EmailCampaignScheduleActions } from './EmailCampaignScheduleActions'

// Khối điều phối trang Tạo / Chỉnh sửa Chiến dịch Email 2 cột (Form trái + Preview & Gửi thử phải)
export function AdminEmailCampaignFormView() {
  const { campaignId } = useParams()
  const [searchParams] = useSearchParams()
  const presetCollectionId = searchParams.get('collectionId')

  const {
    values,
    campaign,
    collections,
    selectedCollection,
    isEditMode,
    isReadOnly,
    isLoading,
    isSaving,
    setField,
    handleSelectCollection,
    handleSaveDraft,
    handleLaunch,
  } = useAdminEmailCampaignForm(campaignId, presetCollectionId)

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-5 px-5 pt-4 pb-6">
          <header className="flex flex-col gap-2">
            <Link
              to="/admin/marketing/email-campaigns"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeftIcon className="size-3.5" />
              <span>Quay lại danh sách chiến dịch email</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                {isEditMode
                  ? 'Chỉnh sửa chiến dịch Email'
                  : 'Tạo chiến dịch Email theo mùa'}
              </h1>
              {campaign && <EmailCampaignStatusBadge status={campaign.status} />}
            </div>
          </header>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Skeleton className="h-[520px] rounded-xl lg:col-span-7" />
              <Skeleton className="h-[520px] rounded-xl lg:col-span-5" />
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <EmailCampaignCollectionSection
                  collectionId={values.collectionId}
                  collections={collections}
                  selectedCollection={selectedCollection}
                  disabled={isReadOnly || isSaving}
                  onSelectCollection={handleSelectCollection}
                />

                <EmailCampaignContentFields
                  values={values}
                  disabled={isReadOnly || isSaving}
                  onChangeField={setField}
                />

                <EmailCampaignScheduleActions
                  scheduledAtLocal={values.scheduledAtLocal}
                  selectedCollection={selectedCollection}
                  isReadOnly={isReadOnly}
                  isSaving={isSaving}
                  onScheduledAtChange={(next) =>
                    setField('scheduledAtLocal', next)
                  }
                  onSaveDraft={() => void handleSaveDraft()}
                  onLaunchNow={() => void handleLaunch('NOW')}
                  onLaunchScheduled={() => void handleLaunch('SCHEDULE')}
                />
              </div>

              <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-5">
                <EmailCampaignLivePreview
                  values={values}
                  seasonTag={selectedCollection?.seasonTag}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

