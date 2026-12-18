import { LeafIcon, XIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { BRAND } from '@/config/brand'

interface SellerSidebarHeaderProps {
  onCloseMobile?: () => void
}

// Phần đầu thanh bên kênh HTX hiển thị logo và nút đóng trên di động
export function SellerSidebarHeader({ onCloseMobile }: SellerSidebarHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-4">
      <Link
        to="/seller"
        onClick={onCloseMobile}
        className="flex items-center gap-2.5"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <LeafIcon className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm leading-tight font-bold tracking-tight text-foreground">
            {BRAND.name}
          </span>
          <span className="text-xs font-medium text-primary">
            Kênh Hợp tác xã
          </span>
        </div>
      </Link>

      {onCloseMobile && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCloseMobile}
          aria-label="Đóng menu"
          className="lg:hidden"
        >
          <XIcon className="size-5" />
        </Button>
      )}
    </div>
  )
}

