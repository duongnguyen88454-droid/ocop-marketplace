import { ArrowLeftIcon, LockIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

import { useAdminCollectionForm } from '../../../hooks/admin/useAdminCollectionForm'
import { AdminCollectionBasicFields } from './AdminCollectionBasicFields'
import { AdminCollectionCriteriaFields } from './AdminCollectionCriteriaFields'
import { AdminCollectionFormActions } from './AdminCollectionFormActions'
import { AdminCollectionScheduleFields } from './AdminCollectionScheduleFields'

// Trang Tạo / Sửa Bộ sưu tập ứng biến từ @blocks-so/form-layout-01
export function AdminCollectionFormView() {
  const { collectionId } = useParams<{ collectionId?: string }>()
  const form = useAdminCollectionForm(collectionId)

  if (form.isLoading) {
    return (
      <div className="flex min-h-full flex-1 justify-center bg-card px-6 py-8 sm:px-10">
        <div className="w-full space-y-5 sm:mx-auto sm:max-w-2xl">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      </div>
    )
  }

  if (form.isNotFound) {
    return (
      <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center bg-card p-6 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          Không tìm thấy bộ sưu tập
        </h3>
        <Button
          size="sm"
          variant="outline"
          className="mt-4"
          nativeButton={false}
          render={<Link to="/admin/marketing/collections" />}
        >
          <ArrowLeftIcon className="size-4" />
          <span>Quay lại danh sách</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex min-h-full flex-1 justify-center bg-card px-6 py-8 sm:px-10">
      <div className="w-full sm:mx-auto sm:max-w-2xl">
        <Link
          to="/admin/marketing/collections"
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          <span>Danh sách bộ sưu tập</span>
        </Link>

        <h3 className="text-2xl font-semibold text-balance text-foreground">
          {form.isEditMode ? 'Chỉnh sửa bộ sưu tập' : 'Tạo bộ sưu tập mới'}
        </h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Thiết lập thông tin dịp lễ, lịch mở đăng ký HTX và tiêu chí sản phẩm OCOP.
        </p>

        {form.isCriteriaLocked && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800">
            <LockIcon className="size-3.5 shrink-0" />
            <span>
              Đã có HTX đăng ký: tiêu chí &amp; mốc bắt đầu đã khóa, chỉ cho gia hạn ngày.
            </span>
          </div>
        )}

        <form
          className="mt-8"
          onSubmit={(e) => {
            e.preventDefault()
            form.publishCampaign()
          }}
        >
          <AdminCollectionBasicFields
            values={form.values}
            errors={form.errors}
            isEditMode={form.isEditMode}
            onChange={form.updateField}
          />
          <Separator className="my-6" />
          <AdminCollectionScheduleFields
            values={form.values}
            errors={form.errors}
            isCriteriaLocked={form.isCriteriaLocked}
            onChange={form.updateField}
          />
          <Separator className="my-6" />
          <AdminCollectionCriteriaFields
            values={form.values}
            errors={form.errors}
            isCriteriaLocked={form.isCriteriaLocked}
            onChange={form.updateField}
          />
          <Separator className="my-6" />
          <AdminCollectionFormActions
            isAlreadyPublished={form.isAlreadyPublished}
            isSubmitting={form.isSubmitting}
            onCancel={form.cancel}
            onSaveDraft={form.saveDraft}
          />
        </form>
      </div>
    </div>
  )
}
