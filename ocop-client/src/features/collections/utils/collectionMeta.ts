import type {
  CollectionComputedStatus,
  CollectionSubmissionStatus,
} from '../types/collection.types'

export const SUBMISSION_STATUS_META: Record<
  CollectionSubmissionStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  PENDING: {
    label: 'Chờ duyệt',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  APPROVED: {
    label: 'Đã duyệt',
    dotClass: 'bg-primary',
    textClass: 'text-primary',
  },
  REJECTED: {
    label: 'Từ chối',
    dotClass: 'bg-destructive',
    textClass: 'text-destructive',
  },
  WITHDRAWN: {
    label: 'Đã rút',
    dotClass: 'bg-muted-foreground/60',
    textClass: 'text-muted-foreground',
  },
}

export const COLLECTION_STATUS_META: Record<
  CollectionComputedStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  DRAFT: {
    label: 'Nháp',
    dotClass: 'bg-slate-400',
    textClass: 'text-slate-600',
  },
  UPCOMING: {
    label: 'Chờ mở ĐK',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
  },
  OPEN: {
    label: 'Mở ĐK',
    dotClass: 'bg-sky-500',
    textClass: 'text-sky-700',
  },
  SCHEDULED: {
    label: 'Chờ chạy',
    dotClass: 'bg-violet-500',
    textClass: 'text-violet-700',
  },
  LIVE: {
    label: 'Đang chạy',
    dotClass: 'bg-primary',
    textClass: 'text-primary',
  },
  ENDED: {
    label: 'Kết thúc',
    dotClass: 'bg-muted-foreground/60',
    textClass: 'text-muted-foreground',
  },
  DISABLED: {
    label: 'Đã tắt',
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

export function getRemainingDaysCount(endDateIso: string): number {
  const endMs = new Date(endDateIso).getTime()
  if (Number.isNaN(endMs)) return 0
  const diffMs = endMs - Date.now()
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
}
