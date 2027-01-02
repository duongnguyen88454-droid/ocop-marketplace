import { useRef, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { getApiErrorMessage } from '@/utils/apiError'
import type { DisputeItem, DisputeDecision } from '../../types/dispute.types'
import { resolveDispute } from '../../api/disputesApi'

export function useResolveDisputeForm(
  id: string,
  onResolved: (result: DisputeItem) => void,
  onConflict: () => void,
  max: number,
) {
  const [decision, setDecision] = useState<DisputeDecision>()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const locked = useRef(false)
  async function submit() {
    if (locked.current || !decision) return
    if (!note.trim()) return setError('Hãy nhập lý do phân xử.')
    const partial = decision === 'PARTIAL_REFUND'
    if (
      partial &&
      (!/^\d+$/.test(amount) || !Number.isSafeInteger(Number(amount)) || Number(amount) < 1)
    )
      return setError('Số tiền hoàn phải là số nguyên dương theo VNĐ.')
    if (partial && Number(amount) > max) return setError('Số tiền vượt hạn mức hoàn một phần.')
    locked.current = true
    setPending(true)
    setError('')
    try {
      const result = await resolveDispute(id, {
        decision,
        note: note.trim(),
        ...(partial ? { refundAmount: Number(amount) } : {}),
      })
      toast.success(
        result.refundStatus === 'PENDING'
          ? 'Đã phân xử. Yêu cầu hoàn tiền đang chờ xử lý.'
          : 'Đã ghi nhận kết quả phân xử.',
      )
      onResolved(result)
    } catch (err) {
      const message = getApiErrorMessage(err, 'Không thể phân xử. Vui lòng kiểm tra lại hồ sơ.')
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        toast.error(message)
        onConflict()
      } else setError(message)
    } finally {
      locked.current = false
      setPending(false)
    }
  }
  return {
    decision,
    setDecision,
    note,
    setNote,
    amount,
    setAmount,
    error,
    setError,
    pending,
    submit,
  }
}
