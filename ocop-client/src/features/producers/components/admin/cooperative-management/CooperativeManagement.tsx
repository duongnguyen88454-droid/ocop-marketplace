import { Card, CardContent } from '@/components/ui/card'

import { useAdminCooperatives } from '../../../hooks/admin'
import { CooperativeDetailDialog } from './cooperative-detail-dialog'
import { CooperativeFiltersBar } from './CooperativeFiltersBar'
import { CooperativeTable } from './CooperativeTable'

// Thành phần chính quản lý danh sách, bộ lọc và xét duyệt hồ sơ hợp tác xã
export function CooperativeManagement() {
  const {
    paginatedCooperatives,
    totalFiltered,
    isLoading,
    isDetailOpen,
    isDetailLoading,
    isSubmitting,
    filter,
    page,
    limit,
    selectedCooperative,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleSearch,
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
            isLoading={isLoading}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onSearch={handleSearch}
            onReset={handleResetFilter}
          />
          <CooperativeTable
            cooperatives={paginatedCooperatives}
            isLoading={isLoading}
            page={page}
            limit={limit}
            total={totalFiltered}
            onPageChange={setPage}
            onViewDetail={handleOpenDetail}
          />
        </CardContent>
      </Card>

      <CooperativeDetailDialog
        open={isDetailOpen}
        isLoading={isDetailLoading}
        isSubmitting={isSubmitting}
        cooperative={selectedCooperative}
        onClose={handleCloseDetail}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  )
}
