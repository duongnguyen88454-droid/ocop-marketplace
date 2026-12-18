import { Card, CardContent } from '@/components/ui/card'

import { useAdminCertificates } from '../../../hooks/admin'
import { CertificateDetailDialog } from './certificate-detail-dialog'
import { CertificateFiltersBar } from './CertificateFiltersBar'
import { CertificateTable } from './CertificateTable'

// Component trang quản lý và xét duyệt chứng nhận OCOP
export function CertificateManagement() {
  const {
    paginatedCertificates,
    totalFiltered,
    filter,
    page,
    limit,
    selectedCertificate,
    setPage,
    handleKeywordChange,
    handleStatusChange,
    handleStarRatingChange,
    handleResetFilter,
    handleOpenDetail,
    handleCloseDetail,
    handleApprove,
    handleReject,
  } = useAdminCertificates()

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Card className="flex flex-1 flex-col overflow-hidden rounded-none border-0 py-0 shadow-none">
        <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-2.5 pb-4">
          <CertificateFiltersBar
            filter={filter}
            onKeywordChange={handleKeywordChange}
            onStatusChange={handleStatusChange}
            onStarRatingChange={handleStarRatingChange}
            onReset={handleResetFilter}
          />
          <CertificateTable
            certificates={paginatedCertificates}
            page={page}
            limit={limit}
            total={totalFiltered}
            onPageChange={setPage}
            onViewDetail={handleOpenDetail}
          />
        </CardContent>
      </Card>

      <CertificateDetailDialog
        certificate={selectedCertificate}
        onClose={handleCloseDetail}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  )
}

