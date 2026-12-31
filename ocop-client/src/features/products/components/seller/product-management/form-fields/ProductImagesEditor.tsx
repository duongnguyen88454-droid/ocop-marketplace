import { useState } from 'react'
import { XIcon } from 'lucide-react'

import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface ProductImagesEditorProps {
  idPrefix: string
  images: string[]
  disabled?: boolean
  onChange: (nextImages: string[]) => void
}

const MAX_IMAGES = 5

// Bộ chọn 1-5 ảnh sản phẩm Base64 dùng chung cho form Thêm và Sửa sản phẩm
export function ProductImagesEditor({
  idPrefix,
  images,
  disabled = false,
  onChange,
}: ProductImagesEditorProps) {
  const [uploadKey, setUploadKey] = useState(0)

  // Thêm ảnh mới vào danh sách (tối đa 5 ảnh) và reset ô tải ảnh
  const handleAddImage = (base64: string) => {
    if (!base64 || images.length >= MAX_IMAGES) return
    onChange([...images, base64])
    setUploadKey((prev) => prev + 1)
  }

  // Xóa 1 ảnh theo vị trí trong danh sách
  const handleRemoveImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index))
  }

  const previewItems = images.map((src, index) => (
    <div
      key={`${index}-${src.slice(0, 24)}`}
      className="relative overflow-hidden rounded-lg border border-border bg-muted/30"
    >
      <img
        src={src}
        alt={`Ảnh sản phẩm ${index + 1}`}
        loading="lazy"
        decoding="async"
        className="h-24 w-full object-cover"
      />
      {index === 0 && (
        <Badge className="absolute bottom-1 left-1 px-1.5 py-0 text-[10px]">
          Ảnh bìa
        </Badge>
      )}
      <Button
        type="button"
        variant="secondary"
        size="icon"
        disabled={disabled}
        onClick={() => handleRemoveImage(index)}
        aria-label="Xóa ảnh"
        className="absolute top-1 right-1 size-6 rounded-full"
      >
        <XIcon className="size-3.5" />
      </Button>
    </div>
  ))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">
          Ảnh sản phẩm ({images.length}/{MAX_IMAGES}){' '}
          <span className="text-destructive">*</span>
        </Label>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previewItems}
        </div>
      )}

      {images.length < MAX_IMAGES && (
        <Base64ImageUpload
          key={uploadKey}
          id={`${idPrefix}-image-${uploadKey}`}
          folder="products"
          value=""
          disabled={disabled}
          placeholder="Thêm ảnh sản phẩm (PNG, JPG, WEBP — tối đa 5MB)"
          onChange={handleAddImage}
        />
      )}
    </div>
  )
}

