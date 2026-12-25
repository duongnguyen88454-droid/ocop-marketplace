import { useState } from 'react'
import { PackageIcon, ShoppingCartIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { SearchBar } from '@/components/ui/search-bar'
import { useIsMobileDevice } from '@/hooks'

import { MainNavDesktop } from './desktop'

// Thanh điều hướng phụ: Mobile chỉ có SearchBar; Desktop gồm Menu chuyển trang + SearchBar + Đơn hàng & Giỏ hàng cùng 1 hàng
export function SubNavbar() {
  const navigate = useNavigate()
  const isMobile = useIsMobileDevice()
  const [keyword, setKeyword] = useState('')

  const handleSearch = (nextKeyword: string) => {
    navigate(nextKeyword ? `/?keyword=${encodeURIComponent(nextKeyword)}` : '/')
  }

  return (
    <div className="border-b border-border bg-card">
      {isMobile ? (
        <div className="mx-auto px-4 py-2.5">
          <SearchBar
            value={keyword}
            onValueChange={setKeyword}
            onSearch={handleSearch}
            placeholder="Tìm kiếm sản phẩm, hợp tác xã..."
          />
        </div>
      ) : (
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 py-2.5 lg:px-5">
          <MainNavDesktop />

          <div className="min-w-0 flex-1 max-w-md">
            <SearchBar
              value={keyword}
              onValueChange={setKeyword}
              onSearch={handleSearch}
              placeholder="Tìm kiếm sản phẩm, hợp tác xã..."
            />
          </div>

          <div className="flex shrink-0 items-center justify-end gap-5 text-sm font-medium text-foreground">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
            >
              <PackageIcon className="size-4 text-primary" />
              <span>Đơn hàng</span>
            </Link>

            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
            >
              <ShoppingCartIcon className="size-4 text-primary" />
              <span>Giỏ hàng</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
