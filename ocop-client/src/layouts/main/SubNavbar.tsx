import { PackageIcon, SearchIcon, ShoppingCartIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Input } from '@/components/ui/input'

// Thanh điều hướng phụ chứa ô tìm kiếm và liên kết đơn hàng, giỏ hàng
export function SubNavbar() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-3 px-4 py-2.5 sm:px-6 md:grid-cols-[1fr_minmax(0,36rem)_1fr] lg:px-8">
        <div className="hidden md:block" aria-hidden="true" />

        <div className="w-full">
          <div className="relative flex items-center">
            <SearchIcon className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Tìm kiếm sản phẩm, hợp tác xã..."
              className="h-9 w-full bg-background pl-9 text-foreground placeholder:text-muted-foreground"
            />
          </div>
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
    </div>
  )
}
