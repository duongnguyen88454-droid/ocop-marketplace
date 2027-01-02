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
  hasTransactions: boolean;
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

export interface DeletedBatchResult {
  id: string;
  batchCode: string;
}

export interface BatchTraceCertificate {
  starRating: '3' | '4' | '5';
  decisionNumber: string;
  issueDate: string;
  expiryDate: string;
  certFileUrl: string | null;
}

// Schema `BatchTraceDetail` trong openapi.yaml
export interface BatchTraceDetail {
  batchCode: string;
  originDate: string;
  expiryDate: string;
  isExpired: boolean;
  productId: string;
  productName: string;
  productImage: string | null;
  ocopStar: number | null;
  cooperativeName: string;
  cooperativeAddress: string;
  provinceCode: string;
  certificate: BatchTraceCertificate | null;
}

export interface BatchTraceRawRow {
  batchCode: string;
  originDate: Date | string;
  expiryDate: Date | string;
  productId: string;
  productName: string;
  productImage: string | null;
  ocopStar: number | null;
  cooperativeName: string;
  cooperativeAddress: string;
  provinceCode: string;
  certStarRating: number | string | null;
  certDecisionNumber: string | null;
  certIssueDate: Date | string | null;
  certExpiryDate: Date | string | null;
  certFileUrl: string | null;
}

