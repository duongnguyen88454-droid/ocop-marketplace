import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'

import type { AdminCollectionFormValues } from '../../../types/collection.types'

interface AdminCollectionBasicFieldsProps {
  isEditMode: boolean
  values: Pick<
    AdminCollectionFormValues,
    'title' | 'slug' | 'priority' | 'description' | 'bannerUrl'
  >
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối nhập Tên, Slug, Độ ưu tiên, Mô tả và ảnh Banner Cloudinary
export function AdminCollectionBasicFields({
  isEditMode,
  values,
  onChange,
}: AdminCollectionBasicFieldsProps) {
  return (
    <div className="space-y-3.5 border-t border-border/60 pt-4">
      <div className="space-y-1.5">
        <Label htmlFor="col-title" className="text-xs font-semibold">
          Tên bộ sưu tập dịp lễ *
        </Label>
        <Input
          id="col-title"
          value={values.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="VD: Tinh hoa Quà Tết OCOP 3 Miền 2027"
          className="h-10 rounded-xl font-semibold"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="col-slug" className="text-xs font-semibold">
            Đường dẫn SEO (Slug)
          </Label>
          <Input
            id="col-slug"
            value={values.slug}
            disabled={isEditMode}
            onChange={(e) => onChange('slug', e.target.value)}
            className="h-9 rounded-xl font-mono text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="col-priority" className="text-xs font-semibold">
            Độ ưu tiên
          </Label>
          <Input
            id="col-priority"
            type="number"
            min={0}
            max={999}
            value={values.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            className="h-9 rounded-xl text-xs tabular-nums"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="col-desc" className="text-xs font-semibold">
          Mô tả ngắn
        </Label>
        <Textarea
          id="col-desc"
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          rows={3}
          className="rounded-xl text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="col-banner" className="text-xs font-semibold">
          Ảnh Banner bộ sưu tập (16:9)
        </Label>
        <Base64ImageUpload
          id="col-banner"
          folder="general"
          value={values.bannerUrl}
          onChange={(url) => onChange('bannerUrl', url)}
          placeholder="Tải ảnh banner lên Cloudinary (PNG/JPG/WEBP ≤ 5MB)"
          previewAlt={values.title || 'Banner bộ sưu tập'}
        />
      </div>
    </div>
  )
}

