import { useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import { completeAdminRefund } from '../../api/adminRefundsApi'
import type { RefundItem } from '../../types/refund.types'

// Hook quản lý dialog xác nhận hoàn tiền thủ công cho Buyer
export function useCompleteRefundDialog(onCompleted: () => void) {
  const [selectedRefund, setSelectedRefund] = useState<RefundItem | null>(null)
  const [refundRef, setRefundRef] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openDialog = (refund: RefundItem) => {
    setSelectedRefund(refund)
    setRefundRef('')
    setAdminNote('')
    setError(null)
  }

  const closeDialog = () => {
    if (isSubmitting) return
    setSelectedRefund(null)
    setRefundRef('')
    setAdminNote('')
    setError(null)
  }

  const handleSubmit = async () => {
    if (!selectedRefund) return
    const trimmedRef = refundRef.trim()
    if (!trimmedRef) {
      setError('Vui lòng nhập mã giao dịch hoàn tiền (refundRef).')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      await completeAdminRefund(selectedRefund.id, {
        refundRef: trimmedRef,
        adminNote: adminNote.trim() || undefined,
      })
      toast.success('Đã xác nhận hoàn tiền cho người mua.')
      setSelectedRefund(null)
      setRefundRef('')
      setAdminNote('')
      onCompleted()
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Không thể xác nhận hoàn tiền. Vui lòng thử lại.',
      )
      setError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    selectedRefund,
    refundRef,
    adminNote,
    error,
    isSubmitting,
    setRefundRef,
    setAdminNote,
    openDialog,
    closeDialog,
    handleSubmit,
  }
}

