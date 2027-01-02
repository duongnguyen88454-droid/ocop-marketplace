import { isValidSlug } from '@/utils/validation'

import type {
  AdminCollectionFormErrors,
  AdminCollectionFormValues,
  AdminCollectionItem,
  CreateCollectionPayload,
  UpdateCollectionPayload,
} from '../types/collection.types'

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function addDays(base: Date, days: number, hours: number, minutes: number): Date {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  next.setHours(hours, minutes, 0, 0)
  return next
}

// Chuyển tiêu đề tiếng Việt sang đường dẫn SEO slug chuẩn
export function slugifyCollectionTitle(raw: string): string {
  return raw
    .normalize('NFD')
    .replaceAll(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .replaceAll('Đ', 'd')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
    .slice(0, 120)
}

// Khởi tạo giá trị mặc định hợp lệ cho form tạo Bộ sưu tập mới
export function createDefaultCollectionFormValues(): AdminCollectionFormValues {
  const now = new Date()
  return {
    title: '',
    slug: '',
    description: '',
    bannerUrl: '',
    seasonTag: '',
    registrationStart: formatLocalDateTimeInput(addDays(now, 0, 8, 0)),
    registrationDeadline: formatLocalDateTimeInput(addDays(now, 7, 23, 59)),
    startDate: formatLocalDateTimeInput(addDays(now, 10, 0, 0)),
    endDate: formatLocalDateTimeInput(addDays(now, 30, 23, 59)),
    maxProductsPerCoop: '3',
    minOcopStar: '4',
    minAvailableStock: '',
    showOnHero: true,
  }
}

// Chuyển dữ liệu AdminCollectionItem sang giá trị form để chỉnh sửa
export function mapCollectionToFormValues(
  item: AdminCollectionItem,
): AdminCollectionFormValues {
  return {
    title: item.title,
    slug: item.slug,
    description: item.description ?? '',
    bannerUrl: item.bannerUrl ?? '',
    seasonTag: item.seasonTag,
    registrationStart: formatLocalDateTimeInput(
      new Date(item.registrationStart),
    ),
    registrationDeadline: formatLocalDateTimeInput(
      new Date(item.registrationDeadline),
    ),
    startDate: formatLocalDateTimeInput(new Date(item.startDate)),
    endDate: formatLocalDateTimeInput(new Date(item.endDate)),
    maxProductsPerCoop: String(item.maxProductsPerCoop),
    minOcopStar: item.minOcopStar === null ? '' : String(item.minOcopStar),
    minAvailableStock:
      item.minAvailableStock === null ? '' : String(item.minAvailableStock),
    showOnHero: item.showOnHero,
  }
}

// Validate dữ liệu form khớp quy tắc Backend
export function validateCollectionFormValues(
  values: AdminCollectionFormValues,
): AdminCollectionFormErrors {
  const errors: AdminCollectionFormErrors = {}

  if (values.title.trim().length < 3) {
    errors.title = 'Tối thiểu 3 ký tự'
  } else if (values.title.trim().length > 160) {
    errors.title = 'Tối đa 160 ký tự'
  }
  if (!values.seasonTag.trim()) {
    errors.seasonTag = 'Vui lòng nhập nhãn dịp lễ'
  }
  if (values.slug.trim() && !isValidSlug(values.slug)) {
    errors.slug = 'Chỉ gồm chữ thường không dấu, số và dấu gạch ngang'
  }
  if (values.description.trim().length > 2000) {
    errors.description = 'Mô tả tối đa 2.000 ký tự'
  }

  const regStart = new Date(values.registrationStart)
  const regDeadline = new Date(values.registrationDeadline)
  const start = new Date(values.startDate)
  const end = new Date(values.endDate)

  if (Number.isNaN(regStart.getTime())) {
    errors.registrationStart = 'Chọn ngày mở đăng ký'
  }
  if (Number.isNaN(regDeadline.getTime())) {
    errors.registrationDeadline = 'Chọn hạn chót đăng ký'
  } else if (!Number.isNaN(regStart.getTime()) && regDeadline < regStart) {
    errors.registrationDeadline = 'Phải sau ngày mở đăng ký'
  }

  if (Number.isNaN(start.getTime())) {
    errors.startDate = 'Chọn ngày lên sóng'
  } else if (!Number.isNaN(regDeadline.getTime()) && start <= regDeadline) {
    errors.startDate = 'Phải sau hạn chót đăng ký'
  }

  if (Number.isNaN(end.getTime())) {
    errors.endDate = 'Chọn ngày kết thúc'
  } else if (!Number.isNaN(start.getTime()) && end <= start) {
    errors.endDate = 'Phải sau ngày lên sóng'
  } else if (end <= new Date()) {
    errors.endDate = 'Phải ở tương lai'
  }

  const maxPerCoop = Number(values.maxProductsPerCoop)
  if (!Number.isInteger(maxPerCoop) || maxPerCoop < 1 || maxPerCoop > 50) {
    errors.maxProductsPerCoop = 'Từ 1 đến 50'
  }

  if (values.minAvailableStock.trim()) {
    const minStock = Number(values.minAvailableStock)
    if (!Number.isInteger(minStock) || minStock < 1) {
      errors.minAvailableStock = 'Số nguyên dương'
    }
  }

  return errors
}

function parseMinOcopStar(raw: string): 3 | 4 | 5 | null {
  const num = Number(raw)
  if (num === 3 || num === 4 || num === 5) return num
  return null
}

// Chuyển dữ liệu form sang payload tạo mới POST /admin/collections
export function buildCreateCollectionPayload(
  values: AdminCollectionFormValues,
  isActive: boolean,
): CreateCollectionPayload {
  return {
    title: values.title.trim(),
    slug: values.slug.trim() || undefined,
    description: values.description.trim() || undefined,
    bannerUrl: values.bannerUrl.trim() || null,
    seasonTag: values.seasonTag.trim(),
    registrationStart: new Date(values.registrationStart).toISOString(),
    registrationDeadline: new Date(values.registrationDeadline).toISOString(),
    startDate: new Date(values.startDate).toISOString(),
    endDate: new Date(values.endDate).toISOString(),
    maxProductsPerCoop: Number(values.maxProductsPerCoop),
    minOcopStar: parseMinOcopStar(values.minOcopStar),
    minAvailableStock: values.minAvailableStock.trim()
      ? Number(values.minAvailableStock)
      : null,
    isActive,
    showOnHero: values.showOnHero,
  }
}

// Chuyển dữ liệu form sang payload cập nhật PATCH /admin/collections/:id (tự bỏ trường khóa khi đã có SP)
export function buildUpdateCollectionPayload(
  values: AdminCollectionFormValues,
  opts: {
    isCriteriaLocked: boolean
    isAlreadyPublished: boolean
    activateImmediately: boolean
  },
): UpdateCollectionPayload {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    bannerUrl: values.bannerUrl.trim() || null,
    seasonTag: values.seasonTag.trim(),
    registrationDeadline: new Date(values.registrationDeadline).toISOString(),
    endDate: new Date(values.endDate).toISOString(),
    showOnHero: values.showOnHero,
    ...(!opts.isCriteriaLocked && {
      registrationStart: new Date(values.registrationStart).toISOString(),
      startDate: new Date(values.startDate).toISOString(),
      maxProductsPerCoop: Number(values.maxProductsPerCoop),
      minOcopStar: parseMinOcopStar(values.minOcopStar),
      minAvailableStock: values.minAvailableStock.trim()
        ? Number(values.minAvailableStock)
        : null,
    }),
    ...(!opts.isAlreadyPublished && opts.activateImmediately
      ? { isActive: true }
      : {}),
  }
}

