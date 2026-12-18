import { useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'

const DEFAULT_MAX_SIZE_BYTES = 2 * 1024 * 1024
const DEFAULT_ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

//Component dùng để upload ảnh

interface Base64ImageUploadProps {
  id: string
  name?: string
  value: string
  error?: string
  disabled?: boolean
  placeholder?: string
  previewAlt?: string
  maxSizeBytes?: number
  acceptedTypes?: string[]
  onChange: (base64: string) => void
}

// Hiển thị vùng tải ảnh, kiểm tra hợp lệ và chuyển đổi sang chuỗi Base64
export const Base64ImageUpload = ({
  id,
  name,
  value,
  error,
  disabled = false,
  placeholder = 'Tải ảnh lên (PNG, JPG, WEBP — tối đa 2MB)',
  previewAlt = 'Ảnh đã tải lên',
  maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  onChange,
}: Base64ImageUploadProps) => {
  const [fileName, setFileName] = useState('')
  const [fileError, setFileError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Xử lý khi người dùng chọn file ảnh, kiểm tra định dạng/dung lượng và đọc Base64
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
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
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileName(file.name)
        onChange(reader.result)
      }
    }
    reader.onerror = () => {
      setFileError('Không thể đọc file ảnh này vui lòng thử lại.')
    }
    reader.readAsDataURL(file)
  }

  // Xóa ảnh đã chọn và đặt lại giá trị input file
  const handleRemove = () => {
    setFileName('')
    setFileError(null)
    onChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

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
        disabled={disabled}
        className="sr-only"
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/60 p-3">
          <img
            src={value}
            alt={previewAlt}
            className="h-16 w-16 shrink-0 rounded-lg border border-border/60 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {fileName || previewAlt}
            </p>
            <button
              type="button"
              disabled={disabled}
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
            disabled={disabled}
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
          <ImagePlus className="h-5 w-5 shrink-0 text-primary" />
          <span>{placeholder}</span>
        </label>
      )}

      {displayError && <FieldError>{displayError}</FieldError>}
    </Field>
  )
}

