import type {
  ActiveFilterBadge,
  CooperativeQuadrant,
  Filters,
} from '../types/adminDashboard.types'
import type { SellerFilters } from '../types/sellerDashboard.types'
import {
  getProvinceDisplayName,
  getRegionLabel,
} from '@/constants/vietnamProvinces'

export const REGION_FILTER_OPTIONS = [
  { value: '', label: 'Toàn quốc (3 miền)' },
  { value: 'NORTH', label: 'Miền Bắc' },
  { value: 'CENTRAL', label: 'Miền Trung & Tây Nguyên' },
  { value: 'SOUTH', label: 'Miền Nam' },
]

export const PERISHABLE_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả loại hàng' },
  { value: 'true', label: 'Hàng tươi / cần giữ lạnh' },
  { value: 'false', label: 'Hàng khô / bảo quản thường' },
]

export const OCOP_STAR_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả hạng sao' },
  { value: '3', label: 'OCOP 3 sao' },
  { value: '4', label: 'OCOP 4 sao' },
  { value: '5', label: 'OCOP 5 sao' },
]

export const QUADRANT_META: Record<
  CooperativeQuadrant,
  { label: string; color: string }
> = {
  LEADER: { label: 'Dẫn đầu', color: '#075313' },
  POTENTIAL: { label: 'Tiềm năng', color: '#0284C7' },
  QUALITY_RISK: { label: 'Cần lưu ý chất lượng', color: '#BC470A' },
  NEEDS_BOOST: { label: 'Cần thúc đẩy', color: '#64748B' },
}

export const QUADRANT_ORDER: readonly CooperativeQuadrant[] = [
  'LEADER',
  'POTENTIAL',
  'QUALITY_RISK',
  'NEEDS_BOOST',
]

// Tạo danh sách Active Filter Badges cho Admin Dashboard
export function buildAdminActiveBadges(
  filters: Filters,
  selectedCoopName: string | undefined,
  update: (next: Filters) => void,
): ActiveFilterBadge[] {
  const badges: ActiveFilterBadge[] = []

  if (filters.region) {
    badges.push({
      key: 'region',
      label: `Vùng: ${getRegionLabel(filters.region)}`,
      onRemove: () => update({ ...filters, region: undefined }),
    })
  }
  if (filters.provinceCode) {
    badges.push({
      key: 'province',
      label: `Tỉnh: ${getProvinceDisplayName(filters.provinceCode)}`,
      onRemove: () => update({ ...filters, provinceCode: undefined }),
    })
  }
  if (filters.coopId) {
    badges.push({
      key: 'coop',
      label: `HTX: ${selectedCoopName ?? filters.coopId.slice(0, 8)}`,
      onRemove: () => update({ ...filters, coopId: undefined }),
    })
  }
  if (filters.channel) {
    badges.push({
      key: 'channel',
      label: `Kênh: ${filters.channel}`,
      onRemove: () => update({ ...filters, channel: undefined }),
    })
  }
  if (filters.isPerishable !== undefined) {
    badges.push({
      key: 'perishable',
      label: filters.isPerishable ? 'Hàng tươi sống' : 'Hàng khô / thường',
      onRemove: () => update({ ...filters, isPerishable: undefined }),
    })
  }
  if (filters.ocopStar) {
    badges.push({
      key: 'star',
      label: `OCOP ${filters.ocopStar} sao`,
      onRemove: () => update({ ...filters, ocopStar: undefined }),
    })
  }

  return badges
}

// Tạo danh sách Active Filter Badges cho Seller HTX Dashboard
export function buildSellerActiveBadges(
  filters: SellerFilters,
  selectedProductName: string | undefined,
  update: (next: SellerFilters) => void,
): ActiveFilterBadge[] {
  const badges: ActiveFilterBadge[] = []

  if (filters.productId) {
    badges.push({
      key: 'product',
      label: `Sản phẩm: ${selectedProductName ?? 'Đang chọn'}`,
      onRemove: () => update({ ...filters, productId: undefined }),
    })
  }
  if (filters.channel) {
    badges.push({
      key: 'channel',
      label: `Kênh: ${filters.channel}`,
      onRemove: () => update({ ...filters, channel: undefined }),
    })
  }
  if (filters.isPerishable !== undefined) {
    badges.push({
      key: 'perishable',
      label: filters.isPerishable ? 'Hàng tươi sống' : 'Hàng khô / thường',
      onRemove: () => update({ ...filters, isPerishable: undefined }),
    })
  }
  if (filters.ocopStar) {
    badges.push({
      key: 'star',
      label: `OCOP ${filters.ocopStar} sao`,
      onRemove: () => update({ ...filters, ocopStar: undefined }),
    })
  }

  return badges
}

