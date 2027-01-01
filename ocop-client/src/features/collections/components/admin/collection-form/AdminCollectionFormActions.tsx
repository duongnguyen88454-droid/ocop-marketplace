import { Button } from '@/components/ui/button'

interface AdminCollectionFormActionsProps {
  isAlreadyPublished: boolean
  isSubmitting: boolean
  onCancel: () => void
  onSaveDraft: () => void
}

// Thanh nút hành động cuối form Tạo / Sửa bộ sưu tập (Hủy, Lưu nháp, Lưu/Mở đăng ký)
export function AdminCollectionFormActions({
  isAlreadyPublished,
  isSubmitting,
  onCancel,
  onSaveDraft,
}: AdminCollectionFormActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <Button
        className="whitespace-nowrap"
        type="button"
        variant="outline"
        onClick={onCancel}
      >
        Hủy
      </Button>

      {!isAlreadyPublished && (
        <Button
          className="whitespace-nowrap"
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onSaveDraft}
        >
          Lưu nháp
        </Button>
      )}

      <Button
        className="whitespace-nowrap"
        type="submit"
        disabled={isSubmitting}
      >
        {isAlreadyPublished ? 'Lưu thay đổi' : 'Bắt đầu mở đăng ký'}
      </Button>
    </div>
  )
}

