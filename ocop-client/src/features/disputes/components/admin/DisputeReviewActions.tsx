import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAppSelector } from '@/app/store/hooks'
import { selectCurrentUser } from '@/features/auth'
import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '@/utils/apiError'
import { reviewDispute } from '../../api/disputesApi'
import type { DisputeDetail } from '../../types/dispute.types'
import { ResolveDisputeForm } from './ResolveDisputeForm'

interface Props {
  item: DisputeDetail
  reload: () => void
}

export function DisputeReviewActions({ item, reload }: Props) {
  const admin = useAppSelector(selectCurrentUser)
  const [busy, setBusy] = useState(false)
  async function receive() {
    if (busy) return
    setBusy(true)
    try {
      await reviewDispute(item.id)
      toast.success('Đã tiếp nhận hồ sơ.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tiếp nhận hồ sơ.'))
    } finally {
      setBusy(false)
      reload()
    }
  }
  if (item.status === 'OPEN')
    return (
      <Button disabled={busy} onClick={receive}>
        {busy ? 'Đang tiếp nhận…' : 'Tiếp nhận khiếu nại'}
      </Button>
    )
  if (!admin || item.reviewedBy !== admin.id)
    return <p className="text-sm text-muted-foreground">Hồ sơ do quản trị viên khác tiếp nhận.</p>
  if (item.financialSummary?.escrowStatus !== 'FROZEN')
    return <p role="alert">Cần kiểm tra khoản ký quỹ trước khi phân xử.</p>
  return <ResolveDisputeForm item={item} onResolved={reload} onConflict={reload} />
}
