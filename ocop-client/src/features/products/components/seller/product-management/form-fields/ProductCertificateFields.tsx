import { Base64ImageUpload } from '@/components/upload/Base64ImageUpload'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import type { OcopStarRating } from '../../../../types/product.types'

interface ProductCertificateFieldsProps {
  idPrefix: string
  title?: string
  starRating: OcopStarRating
  decisionNumber: string
  issueDate: string
  expiryDate: string
  certFileUrl: string
  disabled?: boolean
  onStarRatingChange: (value: OcopStarRating) => void
  onDecisionNumberChange: (value: string) => void
  onIssueDateChange: (value: string) => void
  onExpiryDateChange: (value: string) => void
  onCertFileUrlChange: (value: string) => void
}

const SELECT_CLASS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20'

// Khối nhập thông tin và ảnh giấy chứng nhận OCOP (dùng chung cho Đăng sản phẩm và Nộp lại OCOP)
export function ProductCertificateFields({
  idPrefix,
  title,
  starRating,
  decisionNumber,
  issueDate,
  expiryDate,
  certFileUrl,
  disabled = false,
  onStarRatingChange,
  onDecisionNumberChange,
  onIssueDateChange,
  onExpiryDateChange,
  onCertFileUrlChange,
}: ProductCertificateFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      {title && (
        <p className="text-sm font-medium text-foreground">
          {title} <span className="text-destructive">*</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-star`}>Hạng sao OCOP</Label>
          <select
            id={`${idPrefix}-star`}
            value={starRating}
            onChange={(event) =>
              onStarRatingChange(event.target.value as OcopStarRating)
            }
            disabled={disabled}
            className={SELECT_CLASS}
          >
            <option value="5">OCOP 5 sao</option>
            <option value="4">OCOP 4 sao</option>
            <option value="3">OCOP 3 sao</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-decision`}>Số quyết định</Label>
          <Input
            id={`${idPrefix}-decision`}
            value={decisionNumber}
            onChange={(event) => onDecisionNumberChange(event.target.value)}
            placeholder="VD: 123/QĐ-UBND"
            disabled={disabled}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-issue`}>Ngày cấp</Label>
          <Input
            id={`${idPrefix}-issue`}
            type="date"
            value={issueDate}
            onChange={(event) => onIssueDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-expiry`}>Ngày hết hạn</Label>
          <Input
            id={`${idPrefix}-expiry`}
            type="date"
            value={expiryDate}
            onChange={(event) => onExpiryDateChange(event.target.value)}
            disabled={disabled}
          />
        </div>
      </div>

      <Base64ImageUpload
        id={`${idPrefix}-file`}
        folder="certificates"
        value={certFileUrl}
        disabled={disabled}
        placeholder="Tải ảnh giấy chứng nhận OCOP (PNG, JPG, WEBP — tối đa 5MB)"
        previewAlt="Ảnh giấy chứng nhận OCOP"
        onChange={onCertFileUrlChange}
      />
    </div>
  )
}

