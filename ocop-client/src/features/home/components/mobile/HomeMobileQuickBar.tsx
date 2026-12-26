import { Link, useNavigate } from 'react-router'

import { SearchBar } from '@/components/ui/search-bar'
import { MOCK_HOME_QUICK_LINKS } from '@/mocks'

// Thanh tìm kiếm nhanh (tái sử dụng SearchBar) + hàng lối tắt lọc nhanh cho Trang chủ Mobile
export function HomeMobileQuickBar() {
  const navigate = useNavigate()

  const handleSearch = (keyword: string) => {
    const target = keyword
      ? `/products?keyword=${encodeURIComponent(keyword)}`
      : '/products'
    navigate(target)
  }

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
      <SearchBar
        onSearch={handleSearch}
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

