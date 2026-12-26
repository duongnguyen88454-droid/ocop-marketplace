import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import type {
  ProductDetailSpec,
  PublicProductCertificate,
} from '../../../../types/publicProduct.types'

type DetailTabKey =
  | 'description'
  | 'specs'
  | 'certificate'
  | 'trace'
  | 'reviews'

const TAB_ITEMS: { id: DetailTabKey; label: string }[] = [
  { id: 'description', label: 'Mô tả sản phẩm' },
  { id: 'specs', label: 'Thông số' },
  { id: 'certificate', label: 'Chứng nhận OCOP' },
  { id: 'trace', label: 'Truy xuất nguồn gốc' },
  { id: 'reviews', label: 'Đánh giá' },
]

interface ProductDetailTabsProps {
  description: string
  specs: ProductDetailSpec[]
  certificate: PublicProductCertificate
}

// Khu vực 5 tab chi tiết sản phẩm chạy ngang bên dưới dải Hợp tác xã
export function ProductDetailTabs({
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

  const specRows = specs.map((spec) => (
    <div
      key={spec.label}
      className="grid grid-cols-[130px_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[180px_1fr] sm:gap-4"
    >
      <span className="font-medium text-muted-foreground">{spec.label}</span>
      <span className="text-foreground">{spec.value}</span>
    </div>
  ))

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
              className="max-w-2xl divide-y divide-border/60"
            >
              {specRows}
            </motion.div>
          )}

          {activeTab === 'certificate' && (
            <motion.div
              key="tab-certificate"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-xl space-y-2 text-sm"
            >
              <p>
                <span className="text-muted-foreground">Hạng sao OCOP: </span>
                <strong className="font-semibold text-primary">
                  OCOP {certificate.starRating} sao
                </strong>
              </p>
              <p>
                <span className="text-muted-foreground">Số quyết định: </span>
                <span className="font-medium text-foreground">
                  {certificate.decisionNumber}
                </span>
              </p>
              <p>
                <span className="text-muted-foreground">Thời hạn hiệu lực: </span>
                <span className="text-foreground">
                  {certificate.issueDate} – {certificate.expiryDate}
                </span>
              </p>
            </motion.div>
          )}

          {activeTab === 'trace' && (
            <motion.div
              key="tab-trace"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="max-w-2xl text-sm leading-relaxed text-muted-foreground"
            >
              Sản phẩm được quản lý theo từng lô hàng (FEFO) và gắn tem mã QR
              truy xuất ngày sản xuất, hạn sử dụng và hồ sơ Hợp tác xã trực tiếp
              trên từng thùng hàng khi xuất kho.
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
