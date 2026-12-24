import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'
import { CooperativeProductsTab } from './CooperativeProductsTab'
import { CooperativeStoryTab } from './CooperativeStoryTab'

type CooperativeBodyTab = 'products' | 'story'

const BODY_TABS: { id: CooperativeBodyTab; label: string }[] = [
  { id: 'products', label: 'Sản phẩm' },
  { id: 'story', label: 'Câu chuyện của HTX' },
]

interface CooperativeBodyProps {
  cooperative: PublicCooperativeProfile
}

// Lớp Body của trang HTX: thanh chuyển 2 tab (Sản phẩm / Câu chuyện của HTX)
export function CooperativeBody({ cooperative }: CooperativeBodyProps) {
  const uid = useId()
  const reduce = !!useReducedMotion()
  const [activeTab, setActiveTab] = useState<CooperativeBodyTab>('products')

  const tabButtons = BODY_TABS.map((tab) => {
    const isActive = tab.id === activeTab
    return (
      <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={isActive}
        onClick={() => setActiveTab(tab.id)}
        className={cn(
          'relative cursor-pointer px-5 py-3 text-sm font-medium transition-colors',
          isActive
            ? 'font-semibold text-primary'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span>{tab.label}</span>
        {isActive && (
          <motion.span
            layoutId={reduce ? undefined : `${uid}-coop-tab`}
            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
          />
        )}
      </button>
    )
  })

  return (
    <section className="rounded-2xl border border-border bg-card">
      <div
        role="tablist"
        aria-label="Nội dung gian hàng Hợp tác xã"
        className="flex border-b border-border px-4"
      >
        {tabButtons}
      </div>

      <div className="p-6">
        {activeTab === 'products' ? (
          <CooperativeProductsTab coopId={cooperative.id} />
        ) : (
          <CooperativeStoryTab cooperative={cooperative} />
        )}
      </div>
    </section>
  )
}
