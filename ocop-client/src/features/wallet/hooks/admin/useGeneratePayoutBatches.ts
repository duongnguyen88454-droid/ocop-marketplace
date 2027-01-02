import { useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { generateAdminPayoutBatches } from '../../api/adminPayoutsApi'
import type { GeneratePayoutBatchesResponse } from '../../types/wallet.types'
import {
  getDefaultPayoutPeriod,
  validatePayoutPeriod,
} from '../../utils/adminPayout.util'

// Hook quản lý dialog chốt kỳ đối soát tuần & tạo lệnh chi trả SOA
export function useGeneratePayoutBatches(onGenerated: () => void) {
  const defaults = getDefaultPayoutPeriod()
  const [open, setOpen] = useState(false)
  const [periodStart, setPeriodStart] = useState(defaults.periodStart)
  const [periodEnd, setPeriodEnd] = useState(defaults.periodEnd)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<GeneratePayoutBatchesResponse | null>(
    null,
  )

  const openDialog = () => {
    const fresh = getDefaultPayoutPeriod()
    setPeriodStart(fresh.periodStart)
    setPeriodEnd(fresh.periodEnd)
    setNote('')
    setError(null)
    setResult(null)
    setOpen(true)
  }

  const closeDialog = () => {
    if (isSubmitting) return
    setOpen(false)
    setResult(null)
    setError(null)
  }

  const handleSubmit = async () => {
    const periodError = validatePayoutPeriod(periodStart, periodEnd)
    if (periodError) {
      setError(periodError)
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const response = await generateAdminPayoutBatches({
        periodStart: periodStart || undefined,
        periodEnd: periodEnd || undefined,
        note: note.trim() || undefined,
      })
      setResult(response)
      if (response.createdCount > 0) {
        toast.success(`Đã lập ${response.createdCount} bảng kê chi trả tuần.`)
        onGenerated()
      } else {
        toast('Không có HTX nào đủ điều kiện chốt kỳ mới.')
      }
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Không thể chốt kỳ đối soát. Vui lòng thử lại.',
      )
      setError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    open,
    periodStart,
    periodEnd,
    note,
    error,
    isSubmitting,
    result,
    setPeriodStart,
    setPeriodEnd,
    setNote,
    openDialog,
    closeDialog,
    handleSubmit,
  }
}

