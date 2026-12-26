import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type { PublicCooperativeProfile } from '../../../types/publicCooperative.types'
import { CooperativeStoryTab } from '../shared/CooperativeStoryTab'
import { CooperativeMobileProductsTab } from './CooperativeMobileProductsTab'

type CooperativeBodyTab = 'products' | 'story'

const BODY_TABS: { id: CooperativeBodyTab; label: string }[] = [
  { id: 'products', label: 'Sản phẩm' },
  { id: 'story', label: 'Câu chuyện HTX' },
]

interface CooperativeMobileBodyProps {
  cooperative: PublicCooperativeProfile
}

// Body Gian hàng HTX trên Mobile dính liền Header: 2 tab ngang chia đều 50/50
export function CooperativeMobileBody({
  cooperative,
}: CooperativeMobileBodyProps) {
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
          'relative flex-1 cursor-pointer py-3 text-center text-sm font-medium transition-colors',
          isActive
            ? 'font-semibold text-primary'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span>{tab.label}</span>
        {isActive && (
          <motion.span
            layoutId={reduce ? undefined : `${uid}-coop-mobile-tab`}
            className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-primary"
            transition={{ type: 'spring', stiffness: 500, damping: 38 }}
          />
        )}
      </button>
    )
  })

  return (
    <section className="bg-card">
      <div
        role="tablist"
        aria-label="Nội dung gian hàng Hợp tác xã"
        className="flex border-y border-border/70"
      >
        {tabButtons}
      </div>

      <div className="p-3.5">
        {activeTab === 'products' ? (
          <CooperativeMobileProductsTab coopId={cooperative.id} />
        ) : (
          <CooperativeStoryTab cooperative={cooperative} />
        )}
      </div>
    </section>
  )
}

