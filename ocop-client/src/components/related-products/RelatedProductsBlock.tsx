import * as React from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'

import { ProductCard } from '@/components/ui/product-card'
import { ProductCardSkeleton } from '@/components/ui/product-card-skeleton'
import { cn } from '@/lib/utils'
import type { RelatedProductsBlockProps } from '@/types'

import { RelatedProductsHeader } from './RelatedProductsHeader'

// Khối danh sách sản phẩm trượt ngang (dùng component ProductCard chuẩn)
export function RelatedProductsBlock({
  title,
  tabs,
  isLoading = false,
  viewMoreTo,
  viewMoreLabel,
  className,
}: RelatedProductsBlockProps) {
  const reduce = !!useReducedMotion()
  const uid = React.useId()
  const [activeTabId, setActiveTabId] = React.useState(tabs[0]?.id ?? '')
  const [progress, setProgress] = React.useState({
    start: 0,
    size: 1,
    atStart: true,
    atEnd: false,
  })

  const rowRef = React.useRef<HTMLUListElement>(null)
  const scrollAnimRef = React.useRef<ReturnType<typeof animate> | null>(null)

  const currentTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0]
  const products = currentTab?.products ?? []

  const measure = React.useCallback(() => {
    const el = rowRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress({
      start: max > 0 ? el.scrollLeft / el.scrollWidth : 0,
      size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
      atStart: el.scrollLeft <= 2,
      atEnd: el.scrollLeft >= max - 2,
    })
  }, [])

  React.useEffect(() => {
    const el = rowRef.current
    if (!el) return
    el.scrollLeft = 0
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const timer = setTimeout(measure, 0)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [activeTabId, measure])

  const scrollByStep = (direction: 1 | -1) => {
    const el = rowRef.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card
      ? card.getBoundingClientRect().width + 16
      : el.clientWidth * 0.8
    const target = Math.max(
      0,
      Math.min(
        el.scrollWidth - el.clientWidth,
        el.scrollLeft + direction * step * (el.clientWidth > 700 ? 2 : 1),
      ),
    )
    scrollAnimRef.current?.stop()
    if (reduce) {
      el.scrollLeft = target
    } else {
      scrollAnimRef.current = animate(el.scrollLeft, target, {
        duration: 0.48,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => {
          el.scrollLeft = value
        },
      })
    }
  }

  const cardWidthClass =
    'w-[72%] shrink-0 snap-start @[480px]:w-[45%] @[760px]:w-[calc((100%-3rem)/4)]'

  const skeletonCards = Array.from({ length: 4 }, (_, idx) => (
    <ProductCardSkeleton
      key={`related-skeleton-${idx}`}
      className={cardWidthClass}
    />
  ))

  const productCards = products.map((product, index) => (
    <ProductCard
      key={`${activeTabId}-${product.id}`}
      product={product}
      index={index}
      className={cardWidthClass}
    />
  ))

  const rowContent = isLoading ? skeletonCards : productCards

  return (
    <section
      className={cn('@container w-full', className)}
      aria-labelledby={`${uid}-title`}
    >
      <RelatedProductsHeader
        uid={uid}
        title={title}
        tabs={tabs}
        activeTabId={activeTabId}
        atStart={progress.atStart}
        atEnd={progress.atEnd}
        viewMoreTo={viewMoreTo}
        viewMoreLabel={viewMoreLabel}
        onSelectTab={setActiveTabId}
        onScrollPrev={() => scrollByStep(-1)}
        onScrollNext={() => scrollByStep(1)}
      />

      <ul
        ref={rowRef}
        onScroll={measure}
        aria-busy={isLoading || undefined}
        aria-label={currentTab?.label}
        className="mt-5 flex snap-x snap-mandatory list-none gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {rowContent}
      </ul>

      <div
        className="mt-3 h-0.5 overflow-hidden rounded-full bg-border"
        aria-hidden="true"
      >
        <motion.div
          className="h-full rounded-full bg-primary"
          animate={{
            width: `${progress.size * 100}%`,
            marginLeft: `${progress.start * 100}%`,
          }}
          transition={{ duration: 0.12 }}
        />
      </div>
    </section>
  )
}
