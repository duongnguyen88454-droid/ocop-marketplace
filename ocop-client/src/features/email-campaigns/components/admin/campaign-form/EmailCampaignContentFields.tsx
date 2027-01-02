import { UserRoundPlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import type { EmailCampaignFormValues } from '../../../types/emailCampaign.types'

interface EmailCampaignContentFieldsProps {
  values: EmailCampaignFormValues
  disabled: boolean
  onChangeField: <K extends keyof EmailCampaignFormValues>(
    field: K,
    value: EmailCampaignFormValues[K],
  ) => void
}

// Khối nhập nội dung email tối giản (banner và link đích lấy tự động từ Bộ sưu tập)
export function EmailCampaignContentFields({
  values,
  disabled,
  onChangeField,
}: EmailCampaignContentFieldsProps) {
  const handleInsertFullName = () => {
    onChangeField('bodyText', `${values.bodyText} {{fullName}}`)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="campaign-subject">Tiêu đề email (Subject) *</Label>
        <Input
          id="campaign-subject"
          disabled={disabled}
          value={values.subject}
          onChange={(e) => onChangeField('subject', e.target.value)}
          placeholder="Ví dụ: [Mùa vụ] Khám phá đặc sản OCOP Tết 2027"
          className="rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="campaign-headline">Tiêu đề lớn trong email *</Label>
        <Input
          id="campaign-headline"
          disabled={disabled}
          value={values.headline}
          onChange={(e) => onChangeField('headline', e.target.value)}
          placeholder="Ví dụ: Bộ sưu tập Đặc sản OCOP Mùa Vụ đã mở bán"
          className="rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="campaign-body">Nội dung lời nhắn *</Label>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={disabled}
            onClick={handleInsertFullName}
            className="h-7 rounded-lg text-xs text-primary"
          >
            <UserRoundPlusIcon className="size-3.5" />
            <span>Chèn {'{{fullName}}'}</span>
          </Button>
        </div>
        <Textarea
          id="campaign-body"
          rows={5}
          disabled={disabled}
          value={values.bodyText}
          onChange={(e) => onChangeField('bodyText', e.target.value)}
          placeholder="Nhập lời giới thiệu đặc sản theo mùa..."
          className="rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="campaign-cta-label">Chữ trên nút hành động</Label>
        <Input
          id="campaign-cta-label"
          disabled={disabled}
          value={values.ctaLabel}
          onChange={(e) => onChangeField('ctaLabel', e.target.value)}
          placeholder="Khám phá Bộ sưu tập ngay"
          className="rounded-xl"
        />
      </div>
    </div>
  )
}
