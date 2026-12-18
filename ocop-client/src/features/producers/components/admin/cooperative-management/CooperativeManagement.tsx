import { Card, CardContent } from '@/components/ui/card'

import { useAdminCooperatives } from '../../../hooks/admin'
import { CooperativeDetailDialog } from './cooperative-detail-dialog'
import { CooperativeFiltersBar } from './CooperativeFiltersBar'
import { CooperativeTable } from './CooperativeTable'

// Component trang quản lý và xét duyệt hồ sơ hợp tác xã
export function CooperativeManagement() {
  const {
    paginatedCooperatives,
    totalFiltered,
    filter,
    page,
    limit,
    selectedCooperative,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  } = useAdminCooperatives()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <CooperativeFiltersBar
            filter={filter}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onReset={handleResetFilter}
          />
          <CooperativeTable
            cooperatives={paginatedCooperatives}
            page={page}
            limit={limit}
            total={totalFiltered}
            onPageChange={setPage}
            onViewDetail={handleOpenDetail}
          />
        </CardContent>
      </Card>

      <CooperativeDetailDialog
        cooperative={selectedCooperative}
        onClose={handleCloseDetail}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  )
}

