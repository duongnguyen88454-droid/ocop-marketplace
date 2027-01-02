import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  getMyHtxApplication,
  resubmitHtxApplication,
} from '../../api/htxApplicationApi'
import type {
  CoopApplicationDetail,
  ResubmitCooperativePayload,
} from '../../types/producer.types'

// Hook lấy trạng thái hồ sơ HTX và xử lý nộp lại hồ sơ khi bị từ chối
export function useHtxApplication() {
  const [application, setApplication] = useState<CoopApplicationDetail | null>(
    null,
  )
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Tải thông tin hồ sơ HTX hiện tại từ GET /htx/application
  useEffect(() => {
    let cancelled = false

    const fetchApplication = async () => {
      try {
        const data = await getMyHtxApplication()
        if (!cancelled) {
          setApplication(data)
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            getApiErrorMessage(error, 'Không thể tải thông tin hồ sơ HTX.'),
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void fetchApplication()
    return () => {
      cancelled = true
    }
  }, [])

  // Gửi lại hồ sơ HTX đã chỉnh sửa qua PUT /htx/application/resubmit
  const handleResubmit = async (payload: ResubmitCooperativePayload) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      const updated = await resubmitHtxApplication(payload)
      setApplication(updated)
      toast.success('Đã gửi lại hồ sơ HTX thành công. Vui lòng chờ duyệt.')
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể gửi lại hồ sơ HTX.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    application,
    isLoading,
    isSubmitting,
    handleResubmit,
  }
}

