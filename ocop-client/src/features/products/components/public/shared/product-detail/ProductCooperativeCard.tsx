import { Building2Icon } from 'lucide-react'
import { Link } from 'react-router'

import type { PublicProductCooperative } from '../../../../types/publicProduct.types'

interface ProductCooperativeCardProps {
  cooperative: PublicProductCooperative
}

// Dải thông tin Hợp tác xã chạy ngang toàn chiều rộng bên dưới cụm ảnh & đặt hàng
export function ProductCooperativeCard({
  cooperative,
}: ProductCooperativeCardProps) {
  return (
    <Link
      to={`/cooperatives/${cooperative.id}`}
      className="group block no-underline"
    >
      <div className="flex items-center justify-between gap-4 border-y border-border/70 py-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
            <Building2Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-foreground">
              {cooperative.cooperativeName}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {cooperative.provinceCode}
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}
