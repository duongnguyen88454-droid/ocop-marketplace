import type {
  CollectionComputedStatus,
  CollectionSeasonTag,
} from '../types/collection.types'

export const COLLECTION_SEASON_LABELS: Record<CollectionSeasonTag, string> = {
  TET: 'Tết Nguyên Đán',
  TRUNG_THU: 'Trung Thu',
  HE: 'Đặc sản Mùa Hè',
  MUA_VU: 'Mùa vụ OCOP',
}

export const COLLECTION_STATUS_META: Record<
  CollectionComputedStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  OPEN: {
    label: 'Mở đăng ký',
    dotClass: 'bg-sky-500',
    textClass: 'text-sky-700',
  },
  UPCOMING: {
    label: 'Sắp diễn ra',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  LIVE: {
    label: 'Đang chạy',
    dotClass: 'bg-primary',
    textClass: 'text-primary',
  },
  ENDED: {
    label: 'Đã kết thúc',
    dotClass: 'bg-muted-foreground/60',
    textClass: 'text-muted-foreground',
  },
  DISABLED: {
    label: 'Đã tắt / Nháp',
    dotClass: 'bg-destructive',
    textClass: 'text-destructive',
  },
}

export function formatShortDateVn(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

