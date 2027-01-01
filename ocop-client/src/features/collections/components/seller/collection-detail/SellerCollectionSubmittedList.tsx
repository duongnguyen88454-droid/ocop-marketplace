import { cn } from '@/lib/utils'

import type {
  CollectionComputedStatus,
  CollectionSubmissionItem,
} from '../../../types/collection.types'
import { SellerSubmittedProductRow } from './SellerSubmittedProductRow'

interface SellerCollectionSubmittedListProps {
  collectionStatus: CollectionComputedStatus
  submissions: CollectionSubmissionItem[]
  fullWidthGrid?: boolean
  onWithdraw: (productId: string) => void
}

// Danh sách sản phẩm HTX đã đăng ký vào chiến dịch
export function SellerCollectionSubmittedList({
  collectionStatus,
  submissions,
  fullWidthGrid = false,
  onWithdraw,
}: SellerCollectionSubmittedListProps) {
  const isLive = collectionStatus === 'LIVE'
  const isEnded = collectionStatus === 'ENDED'

  const rows = submissions.map((item) => (
    <SellerSubmittedProductRow
      key={`${item.productId}-${item.submittedAt}`}
      item={item}
      isLive={isLive}
      isEnded={isEnded}
      onWithdraw={onWithdraw}
    />
  ))

  return (
    <section className="space-y-3.5">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Sản phẩm đã đăng ký ({submissions.length})
        </h2>
        <p className="text-xs text-muted-foreground">
          Theo dõi kết quả duyệt hoặc rút sản phẩm trước khi chiến dịch lên sóng.
        </p>
      </div>

      {submissions.length === 0 ? (
        <p className="rounded-xl bg-muted/25 px-4 py-8 text-center text-sm text-muted-foreground">
          Chưa có sản phẩm nào được đăng ký vào chiến dịch này.
        </p>
      ) : (
        <div
          className={cn(
            'grid grid-cols-1 gap-3',
            fullWidthGrid && 'md:grid-cols-2 xl:grid-cols-3',
          )}
        >
          {rows}
        </div>
      )}
    </section>
  )
}
