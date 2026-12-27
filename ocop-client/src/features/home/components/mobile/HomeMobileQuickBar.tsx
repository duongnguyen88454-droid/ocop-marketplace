import { Link } from 'react-router'

import { GlobalSearchBar } from '@/features/search'
import { MOCK_HOME_QUICK_LINKS } from '@/mocks'

// Thanh tìm kiếm nhanh (tái sử dụng GlobalSearchBar có gợi ý tối đa 5 SP) + hàng lối tắt lọc nhanh cho Trang chủ Mobile
export function HomeMobileQuickBar() {
  const quickLinkChips = MOCK_HOME_QUICK_LINKS.map((item) => (
    <Link
      key={item.id}
      to={item.to}
      className="shrink-0 rounded-lg bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors active:bg-primary active:text-primary-foreground"
    >
      {item.label}
    </Link>
  ))

  return (
    <section aria-label="Tìm kiếm và lọc nhanh" className="space-y-2.5">
      <GlobalSearchBar
        placeholder="Tìm đặc sản OCOP, hợp tác xã..."
        enableShortcut={false}
        shortcut=""
      />

      <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {quickLinkChips}
      </div>
    </section>
  )
}

