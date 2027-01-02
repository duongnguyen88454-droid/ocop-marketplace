import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { cn } from '@/lib/utils'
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

// Phần đầu khối sản phẩm: tiêu đề, tab gạch chân sắc nét (không dùng pill) và nút điều hướng
export function RelatedProductsHeader({
  uid,
  title,
  tabs,
  activeTabId,
  atStart,
  atEnd,
  viewMoreTo,
  viewMoreLabel = 'Xem thêm',
  onSelectTab,
  onScrollPrev,
  onScrollNext,
}: RelatedProductsHeaderProps) {
  const tabButtons =
    tabs.length > 1
      ? tabs.map((tab) => {
          const isActive = tab.id === activeTabId
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              className={cn(
                'relative cursor-pointer pb-2 text-sm transition-colors',
                isActive
                  ? 'font-semibold text-primary'
                  : 'font-medium text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                />
              )}
            </button>
          )
        })
      : null

  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-3">
      <div>
        <h2
          id={`${uid}-title`}
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          {title}
        </h2>

        {tabButtons && (
          <div
            role="tablist"
            aria-label="Nhóm sản phẩm"
            className="mt-3 flex flex-wrap gap-5"
          >
            {tabButtons}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        {viewMoreTo && (
          <Link
            to={viewMoreTo}
            className="text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline"
          >
            {viewMoreLabel}
          </Link>
        )}

        <div className="hidden items-center gap-1.5 @[560px]:flex">
          <button
            type="button"
            onClick={onScrollPrev}
            disabled={atStart}
            aria-label="Sản phẩm trước"
            className="grid size-8 cursor-pointer place-items-center rounded-md border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-default disabled:opacity-35"
          >
            <ChevronLeftIcon className="size-4" />
          </button>

          <button
            type="button"
            onClick={onScrollNext}
            disabled={atEnd}
            aria-label="Sản phẩm tiếp theo"
            className="grid size-8 cursor-pointer place-items-center rounded-md border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:cursor-default disabled:opacity-35"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
