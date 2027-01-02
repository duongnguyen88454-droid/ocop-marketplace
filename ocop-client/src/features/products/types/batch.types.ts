import type { OcopStarRating } from './product.types'

// Khớp 100% các schema Batch & Trace trong ocop-server/docs/openapi.yaml

export type ProductInventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'

export type BatchStockStatus =
  | 'IN_STOCK'
  | 'EXPIRING_SOON'
  | 'OUT_OF_STOCK'
  | 'EXPIRED'

// Schema `ProductInventorySummary` (GET /api/v1/htx/batches)
export interface ProductInventorySummary {
  productId: string
  productName: string
  isActive: boolean
  totalRemainingQty: number
  activeBatchCount: number
  expiringSoonBatchCount: number
  nearestExpiryDate: string | null
  inventoryStatus: ProductInventoryStatus
}

// Schema `Batch` (GET/POST /api/v1/htx/products/{productId}/batches, PATCH /api/v1/htx/batches/{batchId})
export interface ProductBatch {
  id: string
  productId: string
  batchCode: string
  originDate: string
  expiryDate: string
  initialQty: number
  remainingQty: number
  hasTransactions: boolean
  status: BatchStockStatus
  qrCodeUrl: string
  createdAt: string
}

export interface BatchTraceCertificate {
  starRating: OcopStarRating
  decisionNumber: string
  issueDate: string
  expiryDate: string
  certFileUrl: string | null
}

// Schema `BatchTraceDetail` (GET /api/v1/trace/{batchCode})
export interface BatchTraceDetail {
  batchCode: string
  originDate: string
  expiryDate: string
  isExpired: boolean
  productId: string
  productName: string
  productImage: string | null
  ocopStar: number | null
  cooperativeName: string
  cooperativeAddress: string
  provinceCode: string
  certificate: BatchTraceCertificate | null
}

// Request body cho POST /api/v1/htx/products/{productId}/batches
export interface CreateBatchPayload {
  originDate: string
  expiryDate: string
  quantity: number
}

// Request body cho PATCH /api/v1/htx/batches/{batchId}
export interface UpdateBatchQuantityPayload {
  remainingQty: number
}

// Query params cho GET /api/v1/htx/batches
export interface ListHtxInventoryParams {
  keyword?: string
  inventoryStatus?: ProductInventoryStatus
  hasExpiringSoon?: boolean
  expiringInDays?: number
  lowStockThreshold?: number
  page?: number
  limit?: number
}

// Query params cho GET /api/v1/htx/products/{productId}/batches
export interface ListProductBatchesParams {
  keyword?: string
  stockStatus?: BatchStockStatus
  expiringInDays?: number
  page?: number
  limit?: number
}

export interface PaginatedInventoryResponse {
  items: ProductInventorySummary[]
  page: number
  total: number
}

export interface PaginatedBatchesResponse {
  items: ProductBatch[]
  page: number
  total: number
}

// Bộ lọc UI cho bảng tổng quan tồn kho HTX
export interface SellerInventoryFilter {
  keyword: string
  inventoryStatus: ProductInventoryStatus | 'ALL'
  hasExpiringSoon: boolean
}

// Bộ lọc UI cho danh sách lô hàng của 1 sản phẩm
export interface ProductBatchesFilter {
  keyword: string
  stockStatus: BatchStockStatus | 'ALL'
}

