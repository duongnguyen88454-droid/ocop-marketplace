import { FieldLabel, type CustomField } from '@puckeditor/core'

import { CloudImageUpload } from '@/components/common'
import type { UploadImageFolder } from '@/lib/uploadApi'

interface CreatePuckImageUploadFieldOptions {
  label: string
  previewAlt?: string
  placeholder?: string
  folder?: UploadImageFolder
}

// Field tùy biến cho Puck tái sử dụng CloudImageUpload (chọn ảnh từ máy tính -> upload Cloudinary qua BE)
export function createPuckImageUploadField({
  label,
  previewAlt = 'Ảnh khối nội dung',
  placeholder = 'Chọn ảnh từ máy (PNG, JPG, WEBP — tối đa 5MB)',
  folder = 'collections',
}: CreatePuckImageUploadFieldOptions): CustomField<string> {
  return {
    type: 'custom',
    label,
    render: ({ id, name, value, onChange, readOnly }) => (
      <FieldLabel label={label} el="div" readOnly={readOnly}>
        <CloudImageUpload
          id={id}
          name={name}
          value={value ?? ''}
          disabled={readOnly}
          folder={folder}
          previewAlt={previewAlt}
          placeholder={placeholder}
          onChange={onChange}
        />
      </FieldLabel>
    ),
  }
}

