import { useEffect, useMemo, useRef, type ChangeEvent } from 'react'
import { ImagePlusIcon, XIcon } from 'lucide-react'

import { FieldLabel } from '@/components/ui/field'

import {
  DISPUTE_ACCEPTED_TYPES,
  DISPUTE_MAX_IMAGES,
} from '../../utils/disputeMeta.util'

interface DisputeImagePickerProps {
  id: string
  label: string
  helperText: string
  files: File[]
  disabled?: boolean
  onAddFiles: (incoming: File[]) => void
  onRemoveFile: (index: number) => void
}

// Bộ chọn nhiều ảnh minh chứng (1–5 ảnh) kèm xem trước thumbnail & nút xóa từng ảnh
export function DisputeImagePicker({
  id,
  label,
  helperText,
  files,
  disabled = false,
  onAddFiles,
  onRemoveFile,
}: DisputeImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const previews = useMemo(
    () =>
      files.map((file, index) => ({
        key: `${file.name}-${file.size}-${file.lastModified}-${index}`,
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [files],
  )

  useEffect(() => {
    return () => {
      for (const item of previews) {
        URL.revokeObjectURL(item.url)
      }
    }
  }, [previews])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    if (selected.length > 0) {
      onAddFiles(selected)
    }
    event.target.value = ''
  }

  const remaining = DISPUTE_MAX_IMAGES - files.length

  const previewTiles = previews.map((item, index) => (
    <div
      key={item.key}
      className="group relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-border/70"
    >
      <img
        src={item.url}
        alt={item.name}
        className="size-full object-cover"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => onRemoveFile(index)}
        aria-label={`Xóa ảnh ${item.name}`}
        className="absolute top-1 right-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-destructive disabled:opacity-50"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  ))

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label} *</FieldLabel>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {files.length}/{DISPUTE_MAX_IMAGES} ảnh
        </span>
      </div>

      <p className="text-xs text-muted-foreground">{helperText}</p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={DISPUTE_ACCEPTED_TYPES.join(',')}
        disabled={disabled || remaining <= 0}
        onChange={handleChange}
        className="sr-only"
      />

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {previewTiles}

        {remaining > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl bg-muted/60 px-2 text-center text-xs font-medium text-muted-foreground ring-1 ring-border/80 transition-colors hover:bg-muted hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlusIcon className="size-5 text-primary" />
            <span>Thêm ảnh</span>
          </button>
        )}
      </div>
    </div>
  )
}
