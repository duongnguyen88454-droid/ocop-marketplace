import { type ReactNode, useState } from 'react'
import { ChevronDownIcon, LeafIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { BRAND } from '@/config/brand'
import { cn } from '@/lib/utils'

interface FooterAccordionItemProps {
  title: string
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
}

function FooterAccordionItem({
  title,
  isOpen,
  onToggle,
  children,
}: FooterAccordionItemProps) {
  return (
    <div className="border-b border-primary/15">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between py-3 text-left text-sm font-semibold text-primary"
      >
        <span>{title}</span>
        <ChevronDownIcon
          className={cn(
            'size-4 shrink-0 text-primary transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="accordion-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1.5 pb-3 text-xs leading-relaxed text-foreground/85">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Chân trang dành riêng cho thiết bị Điện thoại dạng Accordion đóng/mở gọn gàng
export function FooterMobile() {
  const [openId, setOpenId] = useState<string | null>(null)

  const toggle = (id: string) =>
    setOpenId((current) => (current === id ? null : id))

  return (
    <div className="relative mx-auto px-4 py-7">

      <div className="mt-4 border-t border-primary/15">

        <FooterAccordionItem
          title="Thông tin cơ bảng"
          isOpen={openId === 'info'}
          onToggle={() => toggle('info')}
        >
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LeafIcon className="size-3" />
            </div>
            <span className="text-base font-bold text-primary">{BRAND.name}</span>
          </div>
          <p className="text-xs font-small text-primary">{BRAND.slogan}</p>
          <p className="text-xs leading-relaxed text-foreground/85">
            Cầu nối thương mại điện tử sỉ trực tiếp giữa Hợp tác xã sản xuất đặc
            sản vùng miền đạt chuẩn OCOP với doanh nghiệp thu mua toàn quốc.
          </p>

        </FooterAccordionItem>

        <FooterAccordionItem
          title="Bên mua sỉ"
          isOpen={openId === 'buyer'}
          onToggle={() => toggle('buyer')}
        >
          <span>Bảng giá bậc thang &amp; MOQ</span>
          <span>Tách đơn đa Hợp tác xã</span>
          <span>Bảo vệ thanh toán Escrow 48h</span>
        </FooterAccordionItem>

        <FooterAccordionItem
          title="Hợp tác xã"
          isOpen={openId === 'htx'}
          onToggle={() => toggle('htx')}
        >
          <span>Đăng ký gian hàng &amp; OCOP</span>
          <span>Quản lý lô hàng FIFO / FEFO</span>
          <span>Truy xuất QR &amp; Vận đơn Bar Code</span>
        </FooterAccordionItem>

        <FooterAccordionItem
          title="Vận hành & Minh bạch"
          isOpen={openId === 'operations'}
          onToggle={() => toggle('operations')}
        >
          <span>Giao 3PL nội vùng (&le; 80 km)</span>
          <span>Gom chuyến xe lạnh liên tỉnh (&gt; 80 km)</span>
          <span>Giải quyết khiếu nại trực tuyến (ODR)</span>
        </FooterAccordionItem>
      </div>

      <div className="mt-5 flex flex-col items-center gap-1 text-center text-[11px] font-medium text-foreground/85">
        <span>© 2026 {BRAND.name} — Sàn TMĐT B2B Đặc sản vùng miền.</span>
        <span>{BRAND.slogan}</span>
      </div>
    </div >
  )
}
