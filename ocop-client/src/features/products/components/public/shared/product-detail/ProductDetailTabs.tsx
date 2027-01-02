import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { ProductReviewsSection } from '@/features/reviews'
import { cn } from '@/lib/utils'

import type {
  ProductDetailSpec,
  PublicProductCertificate,
} from '../../../../types/publicProduct.types'
import { ProductCertificateTab } from './tabs/ProductCertificateTab'
import { ProductDescriptionTab } from './tabs/ProductDescriptionTab'
import { ProductSpecsTab } from './tabs/ProductSpecsTab'

type DetailTabKey = 'description' | 'specs' | 'certificate' | 'reviews'

const TAB_ITEMS: { id: DetailTabKey; label: string }[] = [
  { id: 'description', label: 'Mô tả sản phẩm' },
  { id: 'specs', label: 'Thông số' },
  { id: 'certificate', label: 'Chứng nhận OCOP' },
  { id: 'reviews', label: 'Đánh giá' },
]

interface ProductDetailTabsProps {
  productId: string
  productName: string
  description: string
  specs: ProductDetailSpec[]
  certificate: PublicProductCertificate
}

// Khu vực 4 tab chi tiết sản phẩm (Mô tả, Thông số, Chứng nhận OCOP, Đánh giá)
export function ProductDetailTabs({
  productId,
  productName,
  description,
  specs,
  certificate,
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
          'relative cursor-pointer py-3 text-sm font-medium transition-colors',
          isActive
            ? 'font-semibold text-primary'
            : 'text-foreground/75 hover:text-foreground',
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

  const activeContent =
    activeTab === 'description' ? (
      <ProductDescriptionTab description={description} />
    ) : activeTab === 'specs' ? (
      <ProductSpecsTab specs={specs} />
    ) : activeTab === 'certificate' ? (
      <ProductCertificateTab certificate={certificate} />
    ) : (
      <ProductReviewsSection productId={productId} productName={productName} />
    )

  return (
    <div className="pt-2">
      <div
        role="tablist"
        aria-label="Thông tin chi tiết sản phẩm"
        className="flex gap-5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-6"
      >
        {tabButtons}
      </div>

      <div className="pt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`tab-${activeTab}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activeContent}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
