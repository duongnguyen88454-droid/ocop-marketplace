import { Navigate } from 'react-router'

import { PageLoader } from '@/components/feedback'

import { useHtxApplication } from '../../../hooks/seller/useHtxApplication'
import { HtxApplicationNotFound } from './HtxApplicationNotFound'
import { HtxApplicationPending } from './HtxApplicationPending'
import { HtxApplicationRejected } from './HtxApplicationRejected'

// Điều phối hiển thị component tương ứng theo từng trạng thái hồ sơ HTX
export function HtxApplicationStatus() {
  const { application, isLoading, isSubmitting, handleResubmit } =
    useHtxApplication()

  if (isLoading) return <PageLoader />
  if (!application) return <HtxApplicationNotFound />
  if (application.approvalStatus === 'APPROVED') {
    return <Navigate to="/seller" replace />
  }
  if (application.approvalStatus === 'PENDING') {
    return (
      <HtxApplicationPending cooperativeName={application.cooperativeName} />
    )
  }

  return (
    <HtxApplicationRejected
      application={application}
      isSubmitting={isSubmitting}
      onResubmit={handleResubmit}
    />
  )
}
