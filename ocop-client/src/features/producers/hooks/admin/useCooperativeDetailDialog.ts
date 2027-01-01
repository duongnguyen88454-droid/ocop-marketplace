import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  approveCooperative,
  getAdminCooperativeDetail,
  rejectCooperative,
} from '../../api/adminCooperativesApi'
import type { CoopApplicationDetail } from '../../types/producer.types'

// Hook quản lý popup xem chi tiết hồ sơ HTX và hành động duyệt/từ chối
export function useCooperativeDetailDialog(onSuccess: () => void) {
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCooperative, setSelectedCooperative] =
    useState<CoopApplicationDetail | null>(null)

  const handleOpenDetail = useCallback(async (coopId: string) => {
    setIsDetailOpen(true)
    setSelectedCooperative(null)
    setIsDetailLoading(true)

    try {
      const detail = await getAdminCooperativeDetail(coopId)
      setSelectedCooperative(detail)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải chi tiết hồ sơ HTX.'),
      )
      setIsDetailOpen(false)
    } finally {
      setIsDetailLoading(false)
    }
  }, [])

  const handleCloseDetail = useCallback(() => {
    if (isSubmitting) return
    setIsDetailOpen(false)
    setSelectedCooperative(null)
  }, [isSubmitting])

  const handleApprove = useCallback(
    async (coopId: string) => {
      if (isSubmitting) return
      setIsSubmitting(true)

      try {
        const result = await approveCooperative(coopId)
        toast.success(
          `Đã duyệt hồ sơ ${result.cooperativeName} và kích hoạt tài khoản.`,
        )
        setIsDetailOpen(false)
        setSelectedCooperative(null)
        onSuccess()
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể duyệt hồ sơ HTX.'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [isSubmitting, onSuccess],
  )

  const handleReject = useCallback(
    async (coopId: string, reason: string) => {
      if (isSubmitting) return
      const trimmedReason = reason.trim()
      if (!trimmedReason) {
        toast.error('Vui lòng nhập lý do từ chối.')
        return
      }

      setIsSubmitting(true)
      try {
        const result = await rejectCooperative(coopId, trimmedReason)
        toast.success(`Đã từ chối hồ sơ ${result.cooperativeName}.`)
        setIsDetailOpen(false)
        setSelectedCooperative(null)
        onSuccess()
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Không thể từ chối hồ sơ HTX.'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [isSubmitting, onSuccess],
  )

  return {
    isDetailOpen,
    isDetailLoading,
    isSubmitting,
    selectedCooperative,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}

