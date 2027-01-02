import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { ProductFilterControls } from './ProductFilterControls'

interface ProductFiltersSidebarProps
  extends ComponentProps<typeof ProductFilterControls> {
  mobileOpen?: boolean
  className?: string
}

// Layer cột bộ lọc bên trái (độc lập hoàn toàn với lưới sản phẩm để dễ gắn Skeleton cho từng phần)
export function ProductFiltersSidebar({
  mobileOpen = false,
  className,
  ...controlProps
}: ProductFiltersSidebarProps) {
  return (
    <aside
      aria-label="Bộ lọc sản phẩm"
      className={cn(
        mobileOpen ? 'block' : 'hidden',
        'rounded-xl bg-card px-4 shadow-xs @[860px]:block @[860px]:rounded-none @[860px]:bg-transparent @[860px]:px-0 @[860px]:shadow-none',
        className,
      )}
    >
      <style>{`.pf-range::-webkit-slider-thumb{pointer-events:auto;-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:999px;background:var(--primary);border:3px solid var(--card);box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:grab}.pf-range::-moz-range-thumb{pointer-events:auto;width:12px;height:12px;border-radius:999px;background:var(--primary);border:3px solid var(--card);cursor:grab}.pf-range::-webkit-slider-runnable-track{background:transparent}`}</style>

      <ProductFilterControls {...controlProps} />
    </aside>
  )
}
