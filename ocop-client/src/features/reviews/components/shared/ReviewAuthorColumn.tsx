import { ShieldCheckIcon } from 'lucide-react'

interface ReviewAuthorColumnProps {
  author: string
  location: string
  verified: boolean
}

function getAuthorInitial(author: string): string {
  return author.trim()[0]?.toUpperCase() ?? 'K'
}

// Cột thông tin người đánh giá (avatar chữ cái đầu, tên đối tác, khu vực, huy hiệu đã mua)
export function ReviewAuthorColumn({
  author,
  location,
  verified,
}: ReviewAuthorColumnProps) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-sm font-bold text-primary"
      >
        {getAuthorInitial(author)}
      </span>

      <div className="flex min-w-0 flex-1 flex-col">
        <p
          title={author}
          className="line-clamp-2 break-words text-sm leading-snug font-semibold text-foreground"
        >
          {author}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {location}
        </p>
        {verified && (
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
            <ShieldCheckIcon className="size-3.5 shrink-0" />
            <span>Đã mua hàng</span>
          </span>
        )}
      </div>
    </div>
  )
}

