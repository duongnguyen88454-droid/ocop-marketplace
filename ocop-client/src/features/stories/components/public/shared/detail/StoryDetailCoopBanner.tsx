import { StoreIcon } from 'lucide-react'
import { Link } from 'react-router'

interface StoryDetailCoopBannerProps {
  coopId: string | null
  cooperativeName: string | null
  compact?: boolean
}

// Thẻ giới thiệu Hợp tác xã tác giả bài viết kèm nút chuyển sang gian hàng
export function StoryDetailCoopBanner({
  coopId,
  cooperativeName,
  compact = false,
}: StoryDetailCoopBannerProps) {
  if (!coopId || !cooperativeName) return null

  if (compact) {
    return (
      <Link
        to={`/cooperatives/${coopId}`}
        className="mb-5 flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2.5"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <StoreIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground">Hợp tác xã</p>
            <p className="truncate text-xs font-bold text-foreground">
              {cooperativeName}
            </p>
          </div>
        </div>
        <span className="shrink-0 text-xs font-semibold text-primary">
          Gian hàng →
        </span>
      </Link>
    )
  }

  return (
    <div className="mb-6 flex items-center justify-between gap-3 rounded-xl bg-background px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
          <StoreIcon className="size-4" />
        </span>
        <div>
          <p className="text-xs text-muted-foreground">
            Câu chuyện từ Hợp tác xã
          </p>
          <p className="text-sm font-bold text-foreground">{cooperativeName}</p>
        </div>
      </div>
      <Link
        to={`/cooperatives/${coopId}`}
        className="shrink-0 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        Xem gian hàng →
      </Link>
    </div>
  )
}

