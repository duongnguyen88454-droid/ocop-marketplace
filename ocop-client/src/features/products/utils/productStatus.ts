import type { ProductCertificateStatus } from '../types/product.types'

// Nhãn và màu badge cho trạng thái chứng nhận OCOP của sản phẩm
export const PRODUCT_CERT_STATUS_MAP: Record<
  ProductCertificateStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  PENDING: { label: 'Chờ duyệt OCOP', variant: 'secondary' },
  APPROVED: { label: 'OCOP hợp lệ', variant: 'default' },
  REJECTED: { label: 'OCOP bị từ chối', variant: 'destructive' },
  EXPIRED: { label: 'OCOP hết hạn', variant: 'outline' },
}

// Định dạng số tiền sang chuẩn tiền tệ Việt Nam (VD: 180.000 ₫)
export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount)
}

