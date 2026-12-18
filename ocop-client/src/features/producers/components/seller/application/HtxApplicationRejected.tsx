import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { APPROVAL_STATUS_BADGE_MAP } from '@/utils'

import type {
  CoopApplicationDetail,
  ResubmitCooperativePayload,
} from '../../../types/producer.types'
import { HtxResubmitForm } from './HtxResubmitForm'

interface HtxApplicationRejectedProps {
  application: CoopApplicationDetail
  isSubmitting: boolean
  onResubmit: (payload: ResubmitCooperativePayload) => Promise<void>
}

// Hiển thị màn hình hồ sơ HTX bị từ chối (REJECTED) kèm lý do và form chỉnh sửa nộp lại
export function HtxApplicationRejected({
  application,
  isSubmitting,
  onResubmit,
}: HtxApplicationRejectedProps) {
  const badge = APPROVAL_STATUS_BADGE_MAP.REJECTED

  return (
    <div className="flex min-h-[480px] items-center justify-center bg-muted/20 p-4 py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle className="text-xl">Chỉnh sửa và nộp lại hồ sơ HTX</CardTitle>
          </div>
          <CardDescription>
            Hồ sơ của bạn chưa đạt yêu cầu. Vui lòng cập nhật lại thông tin theo
            lý do bên dưới và gửi lại cho quản trị viên.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          {application.rejectReason && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
              <p className="text-xs font-medium text-destructive">Lý do từ chối</p>
              <p className="mt-1 text-foreground">{application.rejectReason}</p>
            </div>
          )}

          <HtxResubmitForm
            application={application}
            isSubmitting={isSubmitting}
            onSubmit={onResubmit}
          />
        </CardContent>
      </Card>
    </div>
  )
}

