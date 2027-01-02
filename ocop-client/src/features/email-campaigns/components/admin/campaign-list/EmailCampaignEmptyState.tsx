import { MailIcon, PlusIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface EmailCampaignEmptyStateProps {
  isFiltered: boolean
  onResetFilters: () => void
  onCreateClick: () => void
}

// Trạng thái trống khi chưa có chiến dịch email hoặc không có kết quả khớp bộ lọc
export function EmailCampaignEmptyState({
  isFiltered,
  onResetFilters,
  onCreateClick,
}: EmailCampaignEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-24 w-36 items-center justify-center rounded-xl bg-muted/45">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
          <MailIcon className="size-7" />
        </span>
      </div>

      <h3 className="text-base font-bold text-foreground">
        {isFiltered
          ? 'Không tìm thấy chiến dịch email phù hợp'
          : 'Chưa có chiến dịch email theo mùa nào'}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {isFiltered
          ? 'Thử đổi tab trạng thái hoặc xóa từ khóa tìm kiếm để xem các chiến dịch khác.'
          : 'Tạo chiến dịch email giới thiệu đặc sản OCOP theo mùa và gắn kèm đường link Bộ sưu tập.'}
      </p>

      {isFiltered ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4 rounded-xl px-5"
          onClick={onResetFilters}
        >
          Xem tất cả chiến dịch
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          className="mt-4 rounded-xl px-5"
          onClick={onCreateClick}
        >
          <PlusIcon className="size-4" />
          <span>Tạo chiến dịch đầu tiên</span>
        </Button>
      )}
    </div>
  )
}

