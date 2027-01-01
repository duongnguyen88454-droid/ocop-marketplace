import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils'

import {
  approveCertificate,
  getAdminCertificateDetail,
  rejectCertificate,
} from '../../api/adminCertificatesApi'
import type { OcopCertificateDetail } from '../../types/producer.types'

// Hook quản lý popup xem chi tiết chứng nhận OCOP và hành động duyệt/từ chối
export function useCertificateDetailDialog(onSuccess: () => void) {
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCertificate, setSelectedCertificate] =
    useState<OcopCertificateDetail | null>(null)

  const handleOpenDetail = useCallback(async (certificateId: string) => {
    setIsDetailOpen(true)
    setSelectedCertificate(null)
    setIsDetailLoading(true)

    try {
      const detail = await getAdminCertificateDetail(certificateId)
      setSelectedCertificate(detail)
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Không thể tải chi tiết chứng nhận OCOP.'),
      )
      setIsDetailOpen(false)
    } finally {
      setIsDetailLoading(false)
    }
  }, [])

  const handleCloseDetail = useCallback(() => {
    if (isSubmitting) return
    setIsDetailOpen(false)
    setSelectedCertificate(null)
  }, [isSubmitting])

  const handleApprove = useCallback(
    async (certificateId: string) => {
      if (isSubmitting) return
      setIsSubmitting(true)
      const productName = selectedCertificate?.productName ?? ''

      try {
        await approveCertificate(certificateId)
        toast.success(
          productName
            ? `Đã duyệt chứng nhận OCOP và mở bán sản phẩm "${productName}".`
            : 'Đã duyệt chứng nhận OCOP và mở bán sản phẩm.',
        )
        setIsDetailOpen(false)
        setSelectedCertificate(null)
        onSuccess()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể duyệt chứng nhận OCOP.'),
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [isSubmitting, onSuccess, selectedCertificate?.productName],
  )

  const handleReject = useCallback(
    async (certificateId: string, reason: string) => {
      if (isSubmitting) return
      const trimmedReason = reason.trim()
      if (!trimmedReason) {
        toast.error('Vui lòng nhập lý do từ chối.')
        return
      }

      setIsSubmitting(true)
      const productName = selectedCertificate?.productName ?? ''

      try {
        await rejectCertificate(certificateId, trimmedReason)
        toast.success(
          productName
            ? `Đã từ chối chứng nhận OCOP của sản phẩm "${productName}".`
            : 'Đã từ chối chứng nhận OCOP.',
        )
        setIsDetailOpen(false)
        setSelectedCertificate(null)
        onSuccess()
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể từ chối chứng nhận OCOP.'),
        )
      } finally {
        setIsSubmitting(false)
      }
    },
    [isSubmitting, onSuccess, selectedCertificate?.productName],
  )

  return {
    isDetailOpen,
    isDetailLoading,
    isSubmitting,
    selectedCertificate,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  }
}

