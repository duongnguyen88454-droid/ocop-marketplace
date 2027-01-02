import { useRef, useState } from 'react'
import toast from 'react-hot-toast'

import { getApiErrorMessage } from '@/utils/apiError'

import { openDispute, uploadEvidence } from '../../api/disputesApi'
import type { OpenDisputePayload } from '../../types/dispute.types'
import {
  DISPUTE_ACCEPTED_TYPES,
  DISPUTE_MAX_IMAGES,
} from '../../utils/disputeMeta.util'

const MAX_FILE_BYTES = 5 * 1024 * 1024

function fileSignature(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`
}

function validateIncomingFiles(
  existing: File[],
  incoming: File[],
): { next: File[]; error: string | null } {
  const valid: File[] = []
  const seen = new Set(existing.map(fileSignature))

  for (const file of incoming) {
    if (!DISPUTE_ACCEPTED_TYPES.includes(file.type)) {
      return {
        next: existing,
        error: 'Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF.',
      }
    }
    if (file.size > MAX_FILE_BYTES) {
      return {
        next: existing,
        error: `Ảnh "${file.name}" vượt quá giới hạn 5 MB.`,
      }
    }
    const sig = fileSignature(file)
    if (!seen.has(sig)) {
      seen.add(sig)
      valid.push(file)
    }
  }

  const combined = [...existing, ...valid]
  if (combined.length > DISPUTE_MAX_IMAGES) {
    return {
      next: combined.slice(0, DISPUTE_MAX_IMAGES),
      error: `Mỗi nhóm chỉ được chọn tối đa ${DISPUTE_MAX_IMAGES} ảnh.`,
    }
  }

  return { next: combined, error: null }
}

// Hook quản lý trạng thái, validate ảnh & gọi API mở khiếu nại ODR của Buyer
export function useOpenDisputeDialog(
  subOrderId: string,
  onSubmitted?: (payload: OpenDisputePayload) => void,
) {
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [reason, setReason] = useState('')
  const [batchCode, setBatchCode] = useState('')
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([])
  const [chatFiles, setChatFiles] = useState<File[]>([])
  const [error, setError] = useState('')
  const [stepLabel, setStepLabel] = useState<string | null>(null)
  const locked = useRef(false)

  const pending = stepLabel !== null

  const openDialog = () => {
    setError('')
    setOpen(true)
  }

  const closeDialog = () => {
    if (pending) return
    setOpen(false)
  }

  const addEvidenceFiles = (incoming: File[]) => {
    const result = validateIncomingFiles(evidenceFiles, incoming)
    setEvidenceFiles(result.next)
    setError(result.error ?? '')
  }

  const addChatFiles = (incoming: File[]) => {
    const result = validateIncomingFiles(chatFiles, incoming)
    setChatFiles(result.next)
    setError(result.error ?? '')
  }

  const removeEvidenceFile = (index: number) => {
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== index))
    setError('')
  }

  const removeChatFile = (index: number) => {
    setChatFiles((prev) => prev.filter((_, i) => i !== index))
    setError('')
  }

  const submit = async () => {
    if (locked.current || submitted) return

    const trimmedReason = reason.trim()
    if (!trimmedReason) {
      setError('Vui lòng mô tả lý do khiếu nại.')
      return
    }
    if (evidenceFiles.length < 1 || evidenceFiles.length > DISPUTE_MAX_IMAGES) {
      setError('Vui lòng chọn từ 1 đến 5 ảnh minh chứng sản phẩm.')
      return
    }
    if (chatFiles.length < 1 || chatFiles.length > DISPUTE_MAX_IMAGES) {
      setError('Vui lòng chọn từ 1 đến 5 ảnh chụp trao đổi với HTX.')
      return
    }

    const allFiles = [...evidenceFiles, ...chatFiles]
    const allSignatures = new Set(allFiles.map(fileSignature))
    if (allSignatures.size !== allFiles.length) {
      setError('Ảnh minh chứng và ảnh chụp trao đổi không được trùng nhau.')
      return
    }

    locked.current = true
    setError('')
    try {
      setStepLabel('Đang tải ảnh minh chứng...')
      const uploadedUrls = await Promise.all(allFiles.map(uploadEvidence))
      if (new Set(uploadedUrls).size !== uploadedUrls.length) {
        setError('Vui lòng chọn các ảnh khác nhau cho cả hai nhóm.')
        return
      }

      setStepLabel('Đang gửi hồ sơ khiếu nại...')
      const payload: OpenDisputePayload = {
        reason: trimmedReason,
        batchCode: batchCode || undefined,
        evidenceImageUrls: uploadedUrls.slice(0, evidenceFiles.length),
        chatScreenshotUrls: uploadedUrls.slice(evidenceFiles.length),
      }
      await openDispute(subOrderId, payload)

      setSubmitted(true)
      setOpen(false)
      setReason('')
      setBatchCode('')
      setEvidenceFiles([])
      setChatFiles([])
      toast.success('Đã gửi khiếu nại — hệ thống đã tạm khóa giải ngân.')
      onSubmitted?.(payload)
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Không gửi được khiếu nại. Vui lòng thử lại.'),
      )
    } finally {
      locked.current = false
      setStepLabel(null)
    }
  }

  return {
    open,
    submitted,
    reason,
    batchCode,
    evidenceFiles,
    chatFiles,
    error,
    pending,
    stepLabel,
    setReason,
    setBatchCode,
    openDialog,
    closeDialog,
    addEvidenceFiles,
    addChatFiles,
    removeEvidenceFile,
    removeChatFile,
    submit,
  }
}
