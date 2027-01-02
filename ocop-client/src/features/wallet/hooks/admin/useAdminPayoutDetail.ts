import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  cancelAdminPayoutBatch,
  getAdminPayoutBatchDetail,
  markAdminPayoutBatchPaid,
} from '../../api/adminPayoutsApi'
import type { PayoutBatchDetail } from '../../types/wallet.types'

// Hook tải chi tiết bảng kê SOA và xử lý xác nhận đã chuyển khoản / hủy lệnh
export function useAdminPayoutDetail(batchId: string | undefined) {
  const [detail, setDetail] = useState<PayoutBatchDetail | null>(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(batchId))
  const [error, setError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  const [markPaidOpen, setMarkPaidOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [isMutating, setIsMutating] = useState(false)

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (!batchId) return
    const controller = new AbortController()

    const fetchDetail = async () => {
      try {
        const data = await getAdminPayoutBatchDetail(batchId, controller.signal)
        if (!controller.signal.aborted) {
          setDetail(data)
          setError(null)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            getApiErrorMessage(err, 'Không thể tải chi tiết bảng kê đối soát.'),
          )
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void fetchDetail()
    return () => {
      controller.abort()
    }
  }, [batchId, reloadTick])

  const handleMarkPaid = async (bankRef: string, note?: string) => {
    if (!batchId) return
    setIsMutating(true)
    try {
      await markAdminPayoutBatchPaid(batchId, {
        bankRef: bankRef.trim(),
        note: note?.trim() || undefined,
      })
      toast.success('Đã xác nhận chuyển khoản chi trả cho HTX.')
      setMarkPaidOpen(false)
      reload()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể xác nhận đã chuyển tiền.'))
    } finally {
      setIsMutating(false)
    }
  }

  const handleCancel = async (note: string) => {
    if (!batchId) return
    setIsMutating(true)
    try {
      await cancelAdminPayoutBatch(batchId, { note: note.trim() })
      toast.success('Đã hủy lệnh và hoàn tiền lại vào ví khả dụng HTX.')
      setCancelOpen(false)
      reload()
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể hủy lệnh chi trả.'))
    } finally {
      setIsMutating(false)
    }
  }

  return {
    detail,
    isLoading,
    error,
    markPaidOpen,
    cancelOpen,
    isMutating,
    setMarkPaidOpen,
    setCancelOpen,
    handleMarkPaid,
    handleCancel,
    reload,
  }
}

