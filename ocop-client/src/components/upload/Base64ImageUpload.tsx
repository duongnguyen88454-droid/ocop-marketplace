import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import {
  uploadImageToCloud,
  type UploadImageFolder,
} from '@/lib/uploadApi'
import { getApiErrorMessage } from '@/utils/apiError'

const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024
const DEFAULT_ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]

interface Base64ImageUploadProps {
  id: string
  name?: string
  value: string
  error?: string
  disabled?: boolean
  folder?: UploadImageFolder
  placeholder?: string
  previewAlt?: string
  maxSizeBytes?: number
  acceptedTypes?: string[]
  onChange: (imageUrl: string) => void
}

// Component tải ảnh dùng chung: kiểm tra định dạng/dung lượng, upload lên Cloudinary qua BE và trả về URL ảnh
export const Base64ImageUpload = ({
  id,
  name,
  value,
  error,
  disabled = false,
  folder = 'general',
  placeholder = 'Tải ảnh lên (PNG, JPG, WEBP — tối đa 5MB)',
  previewAlt = 'Ảnh đã tải lên',
  maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  onChange,
}: Base64ImageUploadProps) => {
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
        getApiErrorMessage(err, 'Tải ảnh lên Cloudinary thất bại, vui lòng thử lại.'),
      )
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleRemove = () => {
    setFileName('')
    setFileError(null)
    onChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isBusy = disabled || isUploading
  const displayError = fileError ?? error

  return (
    <Field data-invalid={!!displayError}>
      <input
        ref={fileInputRef}
        id={id}
        name={name ?? id}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleFileChange}
        disabled={isBusy}
        className="sr-only"
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/60 p-3">
          <img
            src={value}
            alt={previewAlt}
            loading="lazy"
            decoding="async"
            className="h-16 w-16 shrink-0 rounded-lg border border-border/60 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {isUploading ? 'Đang tải ảnh lên Cloud...' : fileName || previewAlt}
            </p>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="mt-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
            >
              Chọn ảnh khác
            </button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isBusy}
            onClick={handleRemove}
            aria-label={`Xóa ${previewAlt.toLowerCase()}`}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label
          htmlFor={id}
          aria-invalid={!!displayError}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-border/80 bg-muted/60 px-4 py-3.5 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground aria-invalid:border-destructive"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary" />
              <span>Đang tải ảnh lên Cloud...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-5 w-5 shrink-0 text-primary" />
              <span>{placeholder}</span>
            </>
          )}
        </label>
      )}

      {displayError && <FieldError>{displayError}</FieldError>}
    </Field>
  )
}
