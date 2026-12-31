import { useEffect } from 'react'
import { PackageIcon, ShoppingCartIcon } from 'lucide-react'
import { Link } from 'react-router'

import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { selectAuthInitialized, selectCurrentUser } from '@/features/auth'
import { getCart } from '@/features/cart/api/cartApi'
import {
  clearCartItemCount,
  selectCartItemCount,
  setCartItemCount,
} from '@/features/cart/cartSlice'
import { GlobalSearchBar } from '@/features/search'
import { useIsMobileDevice } from '@/hooks'

import { MainNavDesktop } from './desktop'

// Thanh điều hướng phụ (chỉ hiển thị trên Desktop; Mobile ẩn hoàn toàn để mỗi trang tự đặt thanh tìm kiếm phù hợp)
export function SubNavbar() {
  const dispatch = useAppDispatch()
  const isMobile = useIsMobileDevice()
  const user = useAppSelector(selectCurrentUser)
  const isInitialized = useAppSelector(selectAuthInitialized)
  const cartItemCount = useAppSelector(selectCartItemCount)
  const buyerId = user?.role === 'BUYER' ? user.id : null

  useEffect(() => {
    if (!buyerId) {
      dispatch(clearCartItemCount())
      return
    }
    if (!isInitialized || isMobile) return

    let active = true
    const loadCartCount = async () => {
      try {
        const cart = await getCart()
        if (active) dispatch(setCartItemCount(cart.totalItems))
      } catch {
        // Bỏ qua lỗi im lặng trên thanh điều hướng
      }
    }
    void loadCartCount()
    return () => {
      active = false
    }
  }, [buyerId, dispatch, isInitialized, isMobile])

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
          </Link>

          <Link
            to="/cart"
            className="relative inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-primary"
          >
            <ShoppingCartIcon className="size-4 text-primary" />
            <span>Giỏ hàng</span>
            {cartItemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  )
}
