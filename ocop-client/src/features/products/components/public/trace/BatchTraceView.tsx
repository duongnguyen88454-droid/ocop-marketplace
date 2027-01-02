import { useBatchTrace } from '../../../hooks/public/useBatchTrace'
import { BatchTraceNotFound } from './BatchTraceNotFound'
import { BatchTraceOriginCard } from './BatchTraceOriginCard'
import { BatchTraceProductCard } from './BatchTraceProductCard'
import { BatchTraceSkeleton } from './BatchTraceSkeleton'
import { BatchTraceStatusBanner } from './BatchTraceStatusBanner'

interface BatchTraceViewProps {
  batchCode: string
}

// Khung hiển thị trang Truy xuất nguồn gốc lô hàng công khai (/trace/:batchCode)
export function BatchTraceView({ batchCode }: BatchTraceViewProps) {
  const { trace, isLoading, error } = useBatchTrace(batchCode)

  if (isLoading) {
    return <BatchTraceSkeleton />
  }

  if (!trace) {
    return <BatchTraceNotFound batchCode={batchCode} message={error} />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <BatchTraceStatusBanner
        batchCode={trace.batchCode}
        isExpired={trace.isExpired}
      />
      <BatchTraceProductCard trace={trace} />
      <BatchTraceOriginCard trace={trace} />
    </div>
  )
}

