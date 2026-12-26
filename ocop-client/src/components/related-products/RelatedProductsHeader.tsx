import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { RelatedProductTab } from '@/types'

interface RelatedProductsHeaderProps {
  uid: string
  title: string
  tabs: RelatedProductTab[]
  activeTabId: string
  atStart: boolean
  atEnd: boolean
  viewMoreTo?: string
  viewMoreLabel?: string
  onSelectTab: (tabId: string) => void
  onScrollPrev: () => void
  onScrollNext: () => void
}

// Phần đầu khối sản phẩm: tiêu đề, link Xem thêm và nút điều hướng trái/phải
export function RelatedProductsHeader({
  uid,
  title,
  tabs,
  atStart,
  atEnd,
  viewMoreTo,
  viewMoreLabel = 'Xem thêm',
  onScrollPrev,
  onScrollNext,
}: RelatedProductsHeaderProps) {

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2
          id={`${uid}-title`}
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          {title}
        </h2>

        {tabs.length > 1 && (
          <div
            role="tablist"
            aria-label="Nhóm sản phẩm"
            className="mt-3 flex flex-wrap gap-1"
          >
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {viewMoreTo && (
          <Link
            to={viewMoreTo}
            className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline"
          >
            <span>{viewMoreLabel}</span>
          </Link>
        )}

        <div className="hidden items-center gap-2 @[560px]:flex">
          <button
            type="button"
            onClick={onScrollPrev}
            disabled={atStart}
            aria-label="Sản phẩm trước"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-default disabled:opacity-35"
          >
            <ChevronLeftIcon className="size-4" />
          </button>

          <button
            type="button"
            onClick={onScrollNext}
            disabled={atEnd}
            aria-label="Sản phẩm tiếp theo"
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-default disabled:opacity-35"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

