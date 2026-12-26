import type { ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'

import { ProductFilterControls } from '../shared/product-filters/ProductFilterControls'

interface ProductsMobileFilterDrawerProps
  extends ComponentProps<typeof ProductFilterControls> {
  open: boolean
  filteredCount: number
  onOpenChange: (open: boolean) => void
  onClearAll: () => void
}

// Ngăn kéo bộ lọc trượt từ dưới lên (Bottom Sheet) tái sử dụng Drawer + ProductFilterControls
export function ProductsMobileFilterDrawer({
  open,
  filteredCount,
  onOpenChange,
  onClearAll,
  ...controlProps
}: ProductsMobileFilterDrawerProps) {
  const drawerFooter = (
    <div className="grid w-full grid-cols-2 gap-2.5">
      <Button
        type="button"
        variant="outline"
        onClick={onClearAll}
        className="h-10 rounded-xl"
      >
        Xóa bộ lọc
      </Button>
      <Button
        type="button"
        onClick={() => onOpenChange(false)}
        className="h-10 rounded-xl"
      >
        Xem {filteredCount} sản phẩm
      </Button>
    </div>
  )

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      side="bottom"
      size="lg"
      title="Bộ lọc sản phẩm"
      description="Lọc theo tỉnh thành, hạng sao OCOP, khoảng giá và đánh giá"
      footer={drawerFooter}
      className="rounded-t-2xl bg-card"
    >
      <style>{`.pf-range::-webkit-slider-thumb{pointer-events:auto;-webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:999px;background:var(--primary);border:3px solid var(--card);box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:grab}.pf-range::-moz-range-thumb{pointer-events:auto;width:14px;height:14px;border-radius:999px;background:var(--primary);border:3px solid var(--card);cursor:grab}.pf-range::-webkit-slider-runnable-track{background:transparent}`}</style>

      <ProductFilterControls {...controlProps} />
    </Drawer>
  )
}
