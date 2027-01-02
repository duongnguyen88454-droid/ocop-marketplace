import { useParams } from 'react-router'

import { AdminPayoutDetailView } from '../components/admin/payout-management/AdminPayoutDetailView'

// Trang chi tiết bảng kê đối soát SOA cho Admin (/admin/payout-batches/:batchId)
export function AdminPayoutBatchDetailPage() {
  const { batchId } = useParams<{ batchId: string }>()
  return <AdminPayoutDetailView key={batchId} batchId={batchId} />
}

