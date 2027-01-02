import type { ConfigService } from '@nestjs/config';
import type { ProductBatch } from '../entities/product-batch.entity.js';
import type {
  BatchResponse,
  BatchStockStatus,
  BatchTraceDetail,
  BatchTraceRawRow,
  HtxInventorySummaryRow,
  InventoryStatus,
  ProductInventorySummary,
} from '../interfaces/batch.interface.js';

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Lấy domain gốc của Frontend (ưu tiên CLIENT_URL, fallback FRONTEND_URL) để luôn sinh qrCodeUrl khớp môi trường hiện tại
export function resolveClientBaseUrl(configService: ConfigService): string {
  const configured =
    configService.get<string>('CLIENT_URL') ??
    configService.get<string>('FRONTEND_URL') ??
    'http://localhost:5173';
  const firstOrigin = configured.split(',')[0]?.trim() || 'http://localhost:5173';
  return firstOrigin.replace(/\/+$/, '');
}

// Xác định trạng thái lô hàng theo HSD và tồn kho còn lại
export function resolveBatchStockStatus(
  remainingQty: number,
  expiryDate: string,
  expiringInDays = 7,
  today = getTodayIsoDate(),
): BatchStockStatus {
  const normalizedExpiry = expiryDate.slice(0, 10);
  if (normalizedExpiry < today) {
    return 'EXPIRED';
  }
  if (remainingQty <= 0) {
    return 'OUT_OF_STOCK';
  }
  const warningCutoff = addDaysToIsoDate(today, expiringInDays);
  if (normalizedExpiry <= warningCutoff) {
    return 'EXPIRING_SOON';
  }
  return 'IN_STOCK';
}

export function toBatchResponse(
  batch: ProductBatch,
  hasTransactions: boolean,
  expiringInDays = 7,
  clientBaseUrl?: string,
): BatchResponse {
  const originDate = String(batch.originDate).slice(0, 10);
  const expiryDate = String(batch.expiryDate).slice(0, 10);

  return {
    id: batch.id,
    productId: batch.productId,
    batchCode: batch.batchCode,
    originDate,
    expiryDate,
    initialQty: batch.initialQty,
    remainingQty: batch.remainingQty,
    hasTransactions,
    status: resolveBatchStockStatus(
      batch.remainingQty,
      expiryDate,
      expiringInDays,
    ),
    qrCodeUrl: clientBaseUrl
      ? `${clientBaseUrl}/trace/${batch.batchCode}`
      : batch.qrCodeUrl,
    createdAt: batch.createdAt.toISOString(),
  };
}

// Xác định trạng thái tồn kho tổng thể của 1 sản phẩm theo tổng số lượng còn hạn và ngưỡng sắp hết hàng
export function resolveInventoryStatus(
  totalRemainingQty: number,
  lowStockThreshold = 20,
): InventoryStatus {
  if (totalRemainingQty <= 0) {
    return 'OUT_OF_STOCK';
  }
  if (totalRemainingQty <= lowStockThreshold) {
    return 'LOW_STOCK';
  }
  return 'IN_STOCK';
}

function normalizeNullableIsoDate(value: Date | string | null): string | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

export function toProductInventorySummary(
  row: HtxInventorySummaryRow,
  lowStockThreshold = 20,
): ProductInventorySummary {
  const totalRemainingQty = Number(row.totalRemainingQty) || 0;

  return {
    productId: row.productId,
    productName: row.productName,
    isActive: Boolean(row.isActive),
    totalRemainingQty,
    activeBatchCount: Number(row.activeBatchCount) || 0,
    expiringSoonBatchCount: Number(row.expiringSoonBatchCount) || 0,
    nearestExpiryDate: normalizeNullableIsoDate(row.nearestExpiryDate),
    inventoryStatus: resolveInventoryStatus(
      totalRemainingQty,
      lowStockThreshold,
    ),
  };
}

export function toBatchTraceDetail(row: BatchTraceRawRow): BatchTraceDetail {
  const originDate = normalizeNullableIsoDate(row.originDate) ?? '';
  const expiryDate = normalizeNullableIsoDate(row.expiryDate) ?? '';
  const today = getTodayIsoDate();

  const hasCertificate =
    row.certStarRating !== null &&
    row.certDecisionNumber !== null &&
    row.certIssueDate !== null &&
    row.certExpiryDate !== null;

  return {
    batchCode: row.batchCode,
    originDate,
    expiryDate,
    isExpired: expiryDate < today,
    productId: row.productId,
    productName: row.productName,
    productImage: row.productImage ?? null,
    ocopStar: row.ocopStar === null ? null : Number(row.ocopStar),
    cooperativeName: row.cooperativeName,
    cooperativeAddress: row.cooperativeAddress,
    provinceCode: row.provinceCode,
    certificate: hasCertificate
      ? {
          starRating: String(row.certStarRating) as '3' | '4' | '5',
          decisionNumber: row.certDecisionNumber as string,
          issueDate: normalizeNullableIsoDate(row.certIssueDate) ?? '',
          expiryDate: normalizeNullableIsoDate(row.certExpiryDate) ?? '',
          certFileUrl: row.certFileUrl ?? null,
        }
      : null,
  };
}
