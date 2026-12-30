import { useState } from 'react'
import { ArrowLeftIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Spinner } from '@/components/ui/spinner'
import { useIsMobileDevice } from '@/hooks'
import { cn } from '@/lib/utils'

import { useAdminCollectionForm } from '../../../hooks/useAdminCollectionForm'
import { AdminCollectionFormPane } from './AdminCollectionFormPane'
import { AdminCollectionFormTopBar } from './AdminCollectionFormTopBar'
import { AdminCollectionLivePreview } from './AdminCollectionLivePreview'

// Khối điều phối trang Tạo & Sửa Bộ sưu tập dịp lễ kiểu Split View (Desktop chia đôi, Mobile 2 tab)
export function AdminCollectionFormContainer() {
  const { collectionId } = useParams<{ collectionId?: string }>()
  const isMobile = useIsMobileDevice()
  const form = useAdminCollectionForm(collectionId)

  const [showPreview, setShowPreview] = useState(true)
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form')

  if (form.isLoading) {
    return (
      <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-3 bg-card p-6">
        <Spinner className="size-7 text-primary" />
        <p className="text-sm text-muted-foreground">
          Đang tải thông tin bộ sưu tập...
        </p>
      </div>
    )
  }

  if (form.loadError) {
    return (
      <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h1 className="text-lg font-bold text-foreground">{form.loadError}</h1>
        <Link
          to="/admin/collections"
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách bộ sưu tập</span>
        </Link>
      </div>
    )
  }

  const formPane = (
    <AdminCollectionFormPane
      isEditMode={form.isEditMode}
      values={form.values}
      onSelectPreset={form.applyPreset}
      onChange={form.updateField}
    />
  )

  const previewPane = (
    <AdminCollectionLivePreview
      title={form.values.title}
      description={form.values.description}
      bannerUrl={form.values.bannerUrl}
      seasonTag={form.values.seasonTag}
      startDate={form.values.startDate}
      endDate={form.values.endDate}
      minOcopStar={form.values.minOcopStar}
    />
  )

  return (
    <div className="flex min-h-full flex-1 flex-col bg-card lg:h-screen lg:overflow-hidden">
      <AdminCollectionFormTopBar
        isEditMode={form.isEditMode}
        computedStatus={form.computedStatus}
        showPreview={showPreview}
        isSaving={form.isSaving}
        onTogglePreview={() => setShowPreview((prev) => !prev)}
        onSaveDraft={form.saveDraft}
        onStartCampaign={form.startCampaign}
      />

      {isMobile ? (
        <div className="flex flex-1 flex-col">
          <div className="flex border-b border-border/50 bg-card px-4">
            <button
              type="button"
              onClick={() => setMobileTab('form')}
              className={cn(
                'flex-1 py-2.5 text-xs font-semibold',
                mobileTab === 'form'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground',
              )}
            >
              Cấu hình
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={cn(
                'flex-1 py-2.5 text-xs font-semibold',
                mobileTab === 'preview'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground',
              )}
            >
              Xem trước
            </button>
          </div>
          {mobileTab === 'form' ? formPane : previewPane}
        </div>
      ) : (
        <div
          className={cn(
            'grid min-h-0 flex-1',
            showPreview ? 'grid-cols-12' : 'grid-cols-1',
          )}
        >
          <div
            className={cn(
              'min-h-0',
              showPreview
                ? 'col-span-6 border-r border-border/50'
                : 'mx-auto w-full max-w-3xl',
            )}
          >
            {formPane}
          </div>
          {showPreview && <div className="col-span-6 min-h-0">{previewPane}</div>}
        </div>
      )}
    </div>
  )
}
