import { InboxIcon } from 'lucide-react'

import type {
  AdminSubmissionProductItem,
  AdminSubmissionStatusTab,
} from '../../../../types/collection.types'
import { AdminSubmissionRow } from './AdminSubmissionRow'

interface AdminSubmissionListProps {
  items: AdminSubmissionProductItem[]
  statusTab: AdminSubmissionStatusTab
  hasSearchKeyword: boolean
  isReadOnly: boolean
  onPreview: (item: AdminSubmissionProductItem) => void
  onRequestReject: (item: AdminSubmissionProductItem) => void
}

const EMPTY_LABELS: Record<AdminSubmissionStatusTab, string> = {
  PENDING: 'Hiện không có sản phẩm nào đang chờ duyệt.',
  APPROVED: 'Chưa có sản phẩm nào được duyệt vào bộ sưu tập này.',
  REJECTED: 'Chưa có sản phẩm nào bị từ chối.',
  WITHDRAWN: 'Chưa có sản phẩm nào bị Hợp tác xã rút lại.',
}

// Danh sách sản phẩm đăng ký theo trạng thái đang chọn kèm trạng thái rỗng gọn gàng
export function AdminSubmissionList({
  items,
  statusTab,
  hasSearchKeyword,
  isReadOnly,
  onPreview,
  onRequestReject,
}: AdminSubmissionListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <InboxIcon className="size-8 text-muted-foreground/45" />
        <p className="text-sm text-muted-foreground">
          {hasSearchKeyword
            ? 'Không tìm thấy sản phẩm hoặc Hợp tác xã khớp từ khóa.'
            : EMPTY_LABELS[statusTab]}
        </p>
      </div>
    )
  }

  const rows = items.map((item) => (
    <AdminSubmissionRow
      key={item.productId}
      item={item}
      isReadOnly={isReadOnly}
      onPreview={onPreview}
      onRequestReject={onRequestReject}
    />
  ))

  return <div className="flex flex-col gap-2.5 pt-3">{rows}</div>
}

