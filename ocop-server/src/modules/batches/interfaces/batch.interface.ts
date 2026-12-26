export type BatchStockStatus =
  | 'IN_STOCK'
  | 'EXPIRING_SOON'
  | 'OUT_OF_STOCK'
  | 'EXPIRED';

export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';

// Schema `Batch` trong openapi.yaml
export interface BatchResponse {
  id: string;
  productId: string;
  batchCode: string;
  originDate: string;
  expiryDate: string;
  initialQty: number;
  remainingQty: number;
  status: BatchStockStatus;
  qrCodeUrl: string;
  createdAt: string;
}

// Schema `ProductInventorySummary` trong openapi.yaml
export interface ProductInventorySummary {
  productId: string;
  productName: string;
  isActive: boolean;
  totalRemainingQty: number;
  activeBatchCount: number;
  expiringSoonBatchCount: number;
  nearestExpiryDate: string | null;
  inventoryStatus: InventoryStatus;
}

export interface CreateProductBatchInput {
  productId: string;
  batchCode: string;
  originDate: string;
  expiryDate: string;
  initialQty: number;
  remainingQty: number;
  qrCodeUrl: string;
}

export interface FindProductBatchesParams {
  productId: string;
  keyword?: string;
  stockStatus?: BatchStockStatus;
  expiringInDays: number;
  page: number;
  limit: number;
}

export interface FindHtxInventoryParams {
  coopId: string;
  keyword?: string;
  inventoryStatus?: InventoryStatus;
  hasExpiringSoon?: boolean;
  expiringInDays: number;
  lowStockThreshold: number;
  page: number;
  limit: number;
}

export interface HtxInventorySummaryRow {
  productId: string;
  productName: string;
  isActive: boolean;
  totalRemainingQty: number;
  activeBatchCount: number;
  expiringSoonBatchCount: number;
  nearestExpiryDate: Date | string | null;
}

