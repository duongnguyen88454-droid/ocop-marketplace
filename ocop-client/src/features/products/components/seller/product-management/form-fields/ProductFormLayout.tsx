import type { FormEvent, ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CollapsibleSection } from '@/components/ui/collapsible-section'
import { Spinner } from '@/components/ui/spinner'

import type { WholesaleTierItem } from '../../../../types/product.types'
import { ProductBasicInfoFields } from './ProductBasicInfoFields'
import { ProductImagesEditor } from './ProductImagesEditor'
import { WholesaleTiersEditor } from './WholesaleTiersEditor'

export interface ProductCoreFormState {
  name: string
  setName: (value: string) => void
  description: string
  setDescription: (value: string) => void
  weightKg: string
  setWeightKg: (value: string) => void
  isPerishable: boolean
  setIsPerishable: (checked: boolean) => void
  images: string[]
  setImages: (nextImages: string[]) => void
  tiers: WholesaleTierItem[]
  setTiers: (nextTiers: WholesaleTierItem[]) => void
  formError: string
  handleFormSubmit: (event: FormEvent<HTMLFormElement>) => void
}

interface ProductFormLayoutProps {
  idPrefix: string
  title: string
  titleBadge?: ReactNode
  description: string
  topNotice?: ReactNode
  form: ProductCoreFormState
  certificateSection: ReactNode
  certificateRequired?: boolean
  isSubmitting: boolean
  submitDisabled?: boolean
  cancelLabel?: string
  submitLabel: string
  submittingLabel: string
  onClose: () => void
}

// Khung form chuẩn (lấy CreateProductForm làm gốc) dùng chung cho Thêm mới, Chi tiết/Sửa và Nộp lại sản phẩm
export function ProductFormLayout({
  idPrefix,
  title,
  description,
  topNotice,
  form,
  certificateSection,
  certificateRequired = true,
  isSubmitting,
  submitDisabled = false,
  cancelLabel = 'Hủy',
  submitLabel,
  submittingLabel,
  onClose,
}: ProductFormLayoutProps) {
  return (
    <form onSubmit={form.handleFormSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <DialogTitle className="text-lg">{title}</DialogTitle>
        </div>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="flex max-h-[68vh] flex-col gap-3.5 overflow-y-auto pr-1">
        {topNotice}

        <CollapsibleSection title="Thông tin sản phẩm" required defaultOpen>
          <ProductImagesEditor
            idPrefix={idPrefix}
            images={form.images}
            disabled={isSubmitting}
            onChange={form.setImages}
          />

          <ProductBasicInfoFields
            idPrefix={idPrefix}
            name={form.name}
            description={form.description}
            weightKg={form.weightKg}
            isPerishable={form.isPerishable}
            disabled={isSubmitting}
            onNameChange={form.setName}
            onDescriptionChange={form.setDescription}
            onWeightKgChange={form.setWeightKg}
            onIsPerishableChange={form.setIsPerishable}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Thông tin chứng nhận OCOP"
          required={certificateRequired}
        >
          {certificateSection}
        </CollapsibleSection>

        <CollapsibleSection title="Bảng giá bán sỉ bậc thang" required>
          <WholesaleTiersEditor
            tiers={form.tiers}
            disabled={isSubmitting}
            hideLabel
            onChange={form.setTiers}
          />
        </CollapsibleSection>

        {form.formError && (
          <p className="text-sm text-destructive">{form.formError}</p>
        )}
      </div>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
        >
          {cancelLabel}
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || submitDisabled}
          className="gap-1.5"
        >
          {isSubmitting && <Spinner className="size-4" />}
          <span>{isSubmitting ? submittingLabel : submitLabel}</span>
        </Button>
      </DialogFooter>
    </form>
  )
}

