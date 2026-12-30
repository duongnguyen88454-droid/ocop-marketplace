import {
  type CollectionHolidayPreset,
  MOCK_COLLECTION_PRESETS,
} from '@/mocks'

import type {
  AdminCollectionFormValues,
  AdminCollectionItem,
  CreateCollectionPayload,
  UpdateCollectionPayload,
} from '../types/collection.types'

function toDateTimeLocal(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function defaultOffsetDateTime(daysFromNow: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysFromNow)
  d.setHours(9, 0, 0, 0)
  return toDateTimeLocal(d.toISOString())
}

// Khởi tạo giá trị mặc định cho form (chế độ tạo mới nạp sẵn mẫu Tết để xem Live Preview ngay)
export function createInitialCollectionFormValues(
  isEditMode: boolean,
): AdminCollectionFormValues {
  const preset = MOCK_COLLECTION_PRESETS[0]
  return {
    title: isEditMode ? '' : preset.title,
    slug: isEditMode ? '' : preset.slug,
    description: isEditMode ? '' : preset.description,
    bannerUrl: isEditMode ? '' : preset.bannerUrl,
    seasonTag: isEditMode ? 'MUA_VU' : preset.seasonTag,
    priority: '0',
    registrationStart: defaultOffsetDateTime(0),
    registrationDeadline: defaultOffsetDateTime(7),
    startDate: defaultOffsetDateTime(8),
    endDate: defaultOffsetDateTime(30),
    maxProductsPerCoop: String(preset.maxProductsPerCoop),
    minOcopStar: preset.minOcopStar ? String(preset.minOcopStar) : '',
    minAvailableStock: preset.minAvailableStock
      ? String(preset.minAvailableStock)
      : '',
  }
}

export function mapCollectionItemToFormValues(
  item: AdminCollectionItem,
): AdminCollectionFormValues {
  return {
    title: item.title,
    slug: item.slug,
    description: item.description ?? '',
    bannerUrl: item.bannerUrl ?? '',
    seasonTag: item.seasonTag,
    priority: String(item.priority),
    registrationStart: toDateTimeLocal(item.registrationStart),
    registrationDeadline: toDateTimeLocal(item.registrationDeadline),
    startDate: toDateTimeLocal(item.startDate),
    endDate: toDateTimeLocal(item.endDate),
    maxProductsPerCoop: String(item.maxProductsPerCoop),
    minOcopStar: item.minOcopStar ? String(item.minOcopStar) : '',
    minAvailableStock: item.minAvailableStock
      ? String(item.minAvailableStock)
      : '',
  }
}

export function mapPresetToFormPatch(
  preset: CollectionHolidayPreset,
): Partial<AdminCollectionFormValues> {
  return {
    seasonTag: preset.seasonTag,
    title: preset.title,
    slug: preset.slug,
    description: preset.description,
    bannerUrl: preset.bannerUrl,
    maxProductsPerCoop: String(preset.maxProductsPerCoop),
    minOcopStar: preset.minOcopStar ? String(preset.minOcopStar) : '',
    minAvailableStock: preset.minAvailableStock
      ? String(preset.minAvailableStock)
      : '',
  }
}

export function validateCollectionFormValues(
  values: AdminCollectionFormValues,
  isEditMode: boolean,
): string | null {
  if (values.title.trim().length < 3) {
    return 'Vui lòng nhập tên bộ sưu tập tối thiểu 3 ký tự'
  }
  if (!isEditMode) {
    const regStart = new Date(values.registrationStart)
    const regEnd = new Date(values.registrationDeadline)
    const start = new Date(values.startDate)
    const end = new Date(values.endDate)
    if (!(regStart <= regEnd && regEnd < start && start < end)) {
      return 'Mốc thời gian phải theo thứ tự: Mở ĐK ≤ Hạn ĐK < Bắt đầu chạy < Kết thúc'
    }
  }
  return null
}

export function buildCreateCollectionPayload(
  values: AdminCollectionFormValues,
): CreateCollectionPayload {
  return {
    title: values.title.trim(),
    slug: values.slug.trim() || undefined,
    description: values.description.trim() || undefined,
    bannerUrl: values.bannerUrl || null,
    seasonTag: values.seasonTag,
    priority: Number(values.priority) || 0,
    registrationStart: new Date(values.registrationStart).toISOString(),
    registrationDeadline: new Date(values.registrationDeadline).toISOString(),
    startDate: new Date(values.startDate).toISOString(),
    endDate: new Date(values.endDate).toISOString(),
    maxProductsPerCoop: Math.max(1, Number(values.maxProductsPerCoop) || 3),
    minOcopStar: values.minOcopStar
      ? (Number(values.minOcopStar) as 3 | 4 | 5)
      : null,
    minAvailableStock: values.minAvailableStock.trim()
      ? Math.max(1, Number(values.minAvailableStock))
      : null,
  }
}

export function buildUpdateCollectionPayload(
  values: AdminCollectionFormValues,
  isActive: boolean,
): UpdateCollectionPayload {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    bannerUrl: values.bannerUrl || null,
    priority: Number(values.priority) || 0,
    isActive,
  }
}

