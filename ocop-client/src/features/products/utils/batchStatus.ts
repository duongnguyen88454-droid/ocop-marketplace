import type {
  BatchStockStatus,
  ProductInventoryStatus,
} from '../types/batch.types'

interface StatusMeta {
  label: string
  badgeClassName: string
}

export const INVENTORY_STATUS_META: Record<ProductInventoryStatus, StatusMeta> =
  {
    IN_STOCK: {
      label: 'Còn hàng',
      badgeClassName: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    LOW_STOCK: {
      label: 'Sắp hết hàng',
      badgeClassName: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    OUT_OF_STOCK: {
      label: 'Hết hàng',
      badgeClassName: 'border-rose-200 bg-rose-50 text-rose-700',
    },
  }

export const BATCH_STATUS_META: Record<BatchStockStatus, StatusMeta> = {
  IN_STOCK: {
    label: 'Còn hàng',
    badgeClassName: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  EXPIRING_SOON: {
    label: 'Sắp hết hạn',
    badgeClassName: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  OUT_OF_STOCK: {
    label: 'Hết hàng',
    badgeClassName: 'border-slate-200 bg-slate-100 text-slate-600',
  },
  EXPIRED: {
    label: 'Đã hết hạn',
    badgeClassName: 'border-rose-200 bg-rose-50 text-rose-700',
  },
}

// Định dạng ngày YYYY-MM-DD hoặc ISO sang dd/MM/yyyy
export function formatVnDate(value: string | null | undefined): string {
  if (!value) return '—'
  const datePart = value.slice(0, 10)
  const [year, month, day] = datePart.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}

// Tạo đường dẫn công khai để khách quét QR truy xuất lô hàng
export function buildBatchTraceUrl(batchCode: string): string {
  if (typeof window === 'undefined') {
    return `/trace/${encodeURIComponent(batchCode)}`
  }
  return `${window.location.origin}/trace/${encodeURIComponent(batchCode)}`
}

