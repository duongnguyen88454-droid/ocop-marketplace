import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { CloudImageUpload } from '@/components/common'

import type {
  AdminCollectionFormErrors,
  AdminCollectionFormValues,
} from '../../../types/collection.types'

interface AdminCollectionBasicFieldsProps {
  values: AdminCollectionFormValues
  errors: AdminCollectionFormErrors
  isEditMode: boolean
  onChange: <K extends keyof AdminCollectionFormValues>(
    field: K,
    value: AdminCollectionFormValues[K],
  ) => void
}

// Khối thông tin cơ bản & ảnh Hero Banner theo bố cục grid 6 cột của form-layout-01
export function AdminCollectionBasicFields({
  values,
  errors,
  isEditMode,
  onChange,
}: AdminCollectionBasicFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-6">
      <div className="col-span-full">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-banner">Ảnh Hero Banner</FieldLabel>
          <CloudImageUpload
            id="col-banner"
            folder="collections"
            value={values.bannerUrl}
            onChange={(url) => onChange('bannerUrl', url)}
            placeholder="Tải ảnh banner ngang (PNG, JPG, WEBP)"
            previewAlt="Ảnh Hero Banner"
          />
        </Field>
      </div>

      <div className="col-span-full">
        <label
          htmlFor="col-show-on-hero"
          className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-muted/40 px-4 py-3"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-foreground">
              Hiển thị trên Hero Banner trang chủ
            </p>
            <p className="text-xs text-muted-foreground">
              Tự động đưa ảnh bìa bộ sưu tập lên đầu trang chủ khi chiến dịch
              đang chạy.
            </p>
          </div>
          <input
            id="col-show-on-hero"
            type="checkbox"
            checked={values.showOnHero}
            onChange={(e) => onChange('showOnHero', e.target.checked)}
            className="size-4 accent-primary"
          />
        </label>
      </div>

      <div className="col-span-full sm:col-span-4">

        <Field className="gap-2">
          <FieldLabel htmlFor="col-title">
            Tên bộ sưu tập
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-title"
            value={values.title}
            onChange={(e) => onChange('title', e.target.value)}
            placeholder="Nhập tên bộ sưu tập"
            required
          />
          {errors.title && <FieldError>{errors.title}</FieldError>}
        </Field>
      </div>

      <div className="col-span-full sm:col-span-2">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-season-tag">
            Nhãn dịp lễ
            <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="col-season-tag"
            value={values.seasonTag}
            onChange={(e) => onChange('seasonTag', e.target.value)}
            placeholder="Nhập nhãn thông tin dịp lễ."
            maxLength={50}
            required
          />
          {errors.seasonTag && <FieldError>{errors.seasonTag}</FieldError>}
        </Field>
      </div>

      <div className="col-span-full">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-slug">Đường dẫn</FieldLabel>
          <Input
            id="col-slug"
            maxLength={160}
            aria-invalid={Boolean(errors.slug)}
            value={values.slug}
            disabled={isEditMode}
            onChange={(e) => onChange('slug', e.target.value)}
            placeholder="tu-dong-tao-tu-ten"
          />
          {errors.slug && <FieldError>{errors.slug}</FieldError>}
        </Field>
      </div>

      <div className="col-span-full">
        <Field className="gap-2">
          <FieldLabel htmlFor="col-description">Mô tả</FieldLabel>
          <Textarea
            id="col-description"
            rows={3}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            value={values.description}
            onChange={(e) => onChange('description', e.target.value)}
            placeholder="Mô tả ngắn hiển thị trên trang sự kiện"
          />
          {errors.description && <FieldError>{errors.description}</FieldError>}
        </Field>
      </div>
    </div>
  )
}