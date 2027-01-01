import { useRef, useState, type ChangeEvent } from 'react'

import { uploadImageToCloud, type UploadImageFolder } from '@/lib/uploadApi'
import { getApiErrorMessage } from '@/utils/apiError'

export const DEFAULT_MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const DEFAULT_ACCEPTED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]

interface UseCloudImageUploadParams {
  folder: UploadImageFolder
  maxSizeBytes: number
  acceptedTypes: string[]
  onChange: (imageUrl: string) => void
}

// Hook xử lý kiểm tra file ảnh, tải lên Cloudinary qua BE và xóa ảnh đã chọn
export function useCloudImageUpload({
  folder,
  maxSizeBytes,
  acceptedTypes,
  onChange,
}: UseCloudImageUploadParams) {
  const [fileName, setFileName] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!acceptedTypes.includes(file.type)) {
      setFileError('Chỉ hỗ trợ ảnh định dạng PNG, JPG, WEBP hoặc GIF.')
      event.target.value = ''
      return
    }

    if (file.size > maxSizeBytes) {
      const maxSizeMb = Math.round((maxSizeBytes / (1024 * 1024)) * 10) / 10
      setFileError(`Dung lượng ảnh tối đa ${maxSizeMb}MB.`)
      event.target.value = ''
      return
    }

    setFileError(null)
    setIsUploading(true)
    try {
      const uploaded = await uploadImageToCloud(file, folder)
      setFileName(file.name)
      onChange(uploaded.url)
    } catch (err) {
      setFileError(
        getApiErrorMessage(
          err,
          'Tải ảnh lên Cloudinary thất bại, vui lòng thử lại.',
        ),
      )
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleRemove = () => {
    setFileName('')
    setFileError(null)
    onChange('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const openFilePicker = () => fileInputRef.current?.click()

  return {
    fileInputRef,
    fileName,
    isUploading,
    fileError,
    handleFileChange,
    handleRemove,
    openFilePicker,
  }
}

