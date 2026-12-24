import { Building2Icon } from 'lucide-react'
import { Link } from 'react-router'

import type { PublicProductCooperative } from '../../../../types/publicProduct.types'

interface ProductCooperativeCardProps {
  cooperative: PublicProductCooperative
}

// Thẻ tóm tắt Hợp tác xã sản xuất kèm liên kết tới gian hàng
export function ProductCooperativeCard({
  cooperative,
}: ProductCooperativeCardProps) {
  return (
    <Link to={`/cooperatives/${cooperative.id}`}>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
            <Building2Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {cooperative.cooperativeName}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {cooperative.provinceCode} · {cooperative.address}
            </p>
          </div>
        </div>
      </div>
    </Link>
  )
}
