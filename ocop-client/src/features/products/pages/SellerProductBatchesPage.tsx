import { Navigate, useParams } from 'react-router'

import { ProductBatchesView } from '../components/seller/batch-management'

// Trang danh sách lô hàng chi tiết của 1 sản phẩm (/seller/batches/:productId)
export function SellerProductBatchesPage() {
  const { productId } = useParams<{ productId: string }>()

  if (!productId) {
    return <Navigate to="/seller/batches" replace />
  }

  return <ProductBatchesView productId={productId} />
}

