import { useState } from 'react'
import { PackageIcon, ShoppingCartIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { SearchBar } from '@/components/ui/search-bar'
import { useIsMobileDevice } from '@/hooks'

// Thanh điều hướng phụ chứa ô tìm kiếm và liên kết đơn hàng, giỏ hàng (ẩn link trên thiết bị Mobile)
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
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_minmax(0,36rem)_1fr] items-center gap-3 px-6 py-2.5 lg:px-8">
          <div aria-hidden="true" />

          <div className="w-full">
            <SearchBar
              value={keyword}
              onValueChange={setKeyword}
              onSearch={handleSearch}
              placeholder="Tìm kiếm sản phẩm, hợp tác xã..."
            />
          </div>

          <div className="flex items-center justify-end gap-5 text-sm font-medium text-foreground">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
            >
              <PackageIcon className="size-4 text-primary" />
              <span>Đơn hàng</span>
            </Link>

            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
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
