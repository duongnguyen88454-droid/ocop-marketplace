import { PackageIcon, ShoppingCartIcon } from 'lucide-react'
import { Link } from 'react-router'

import { GlobalSearchBar } from '@/features/search'
import { useIsMobileDevice } from '@/hooks'
import { cn } from '@/lib/utils'

import { MainNavDesktop } from './desktop'
import { useBuyerNavCounts } from './useBuyerNavCounts'

function formatBadgeCount(count: number): string {
  return count > 99 ? '99+' : String(count)
}

// Thanh điều hướng phụ (chỉ hiển thị trên Desktop; Mobile ẩn hoàn toàn để mỗi trang tự đặt thanh tìm kiếm phù hợp)
export function SubNavbar() {
  const isMobile = useIsMobileDevice()
  const { cartItemCount, orderCount } = useBuyerNavCounts(!isMobile)

  if (isMobile) return null

  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 py-2.5 lg:px-5">
        <MainNavDesktop />

        <div className="min-w-0 flex-1 max-w-md">
          <GlobalSearchBar placeholder="Tìm kiếm sản phẩm, hợp tác xã..." />
        </div>

        <div className="flex shrink-0 items-center justify-end gap-5 text-sm font-medium text-foreground">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
          >
            <PackageIcon className="size-4 text-primary" />
            <span>Đơn hàng</span>
            <span
              className={cn(
                'inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tabular-nums',
                orderCount > 0
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {formatBadgeCount(orderCount)}
            </span>
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
          >
            <ShoppingCartIcon className="size-4 text-primary" />
            <span>Giỏ hàng</span>
            <span
              className={cn(
                'inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tabular-nums',
                cartItemCount > 0
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {formatBadgeCount(cartItemCount)}
            </span>
          </Link>
        </div>
      </div>
    </div>
  )
}
