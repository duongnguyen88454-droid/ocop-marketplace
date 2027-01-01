import { useParams } from 'react-router'

import { BatchTraceView } from '@/features/products/components/public/trace'
import { BatchTraceNotFound } from '@/features/products/components/public/trace/BatchTraceNotFound'

// Trang công khai truy xuất nguồn gốc sản phẩm OCOP qua mã QR (/trace/:batchCode)
export function BatchTracePage() {
  const { batchCode } = useParams<{ batchCode: string }>()

  if (!batchCode) {
    return (
      <BatchTraceNotFound message="Đường dẫn truy xuất thiếu mã lô hàng." />
    )
  }

  return <BatchTraceView batchCode={batchCode} />
}

