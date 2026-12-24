import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { ProductDetailSpec } from '../../../../types/publicProduct.types'

type DetailTabKey = 'description' | 'specs' | 'reviews'

const TAB_ITEMS: { id: DetailTabKey; label: string }[] = [
  { id: 'description', label: 'Mô tả sản phẩm' },
  { id: 'specs', label: 'Thông số & Chứng nhận' },
  { id: 'reviews', label: 'Đánh giá' },
]

interface ProductDetailTabsProps {
  description: string
  specs: ProductDetailSpec[]
}

// Khu vực tab chi tiết sản phẩm (Mô tả, Thông số OCOP, Đánh giá)
export function ProductDetailTabs({
  description,
  specs
}: ProductDetailTabsProps) {
  const uid = useId()
  const reduce = !!useReducedMotion()
  const [activeTab, setActiveTab] = useState<DetailTabKey>('description')

  const tabButtons = TAB_ITEMS.map((tab) => {
    const isActive = tab.id === activeTab
    return (
      <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => setActiveTab(tab.id)}
        className={cn(
          'relative cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'font-semibold text-primary'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span>{tab.label}</span>
        {isActive && (
          <motion.span
            layoutId={reduce ? undefined : `${uid}-detail-tab`}
            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
          />
        )}
      </button>
    )
  })

  //Dùng để chuyển hóa các thông tin trong tab Thông số & Chứng nhận
  const specRows = specs.map((spec) => (
    <div
      key={spec.label}
      className="grid grid-cols-[180px_1fr] gap-4 border-b border-border py-2.5 text-sm last:border-b-0"
    >
      <span className="font-medium text-muted-foreground">{spec.label}</span>
      <span className="text-foreground">{spec.value}</span>
    </div>
  ))

  return (
    <div className="mt-10 rounded-2xl border border-border bg-card p-6">
      <div
        role="tablist"
        aria-label="Thông tin chi tiết sản phẩm"
        className="flex flex-wrap border-b border-border"
      >
        {tabButtons}
      </div>

      <div className="pt-5">
        <AnimatePresence mode="wait">
          {activeTab === 'description' && (
            <motion.div
              key="tab-description"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-3xl text-sm leading-relaxed whitespace-pre-line text-foreground/90"
            >
              {description}
            </motion.div>
          )}

          {activeTab === 'specs' && (
            <motion.div
              key="tab-specs"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-2xl"
            >
              {specRows}
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              key="tab-reviews"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="text-sm text-muted-foreground"
            >
              Đánh giá của sản phẩm
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

