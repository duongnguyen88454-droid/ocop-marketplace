import { StarIcon } from 'lucide-react'
import { Link } from 'react-router'

interface ProductDetailHeaderProps {
  name: string
  ratingAvg: number
  soldCount: number
  weightKg: number
}

// Đường dẫn Breadcrumb, tiêu đề và chỉ số đánh giá / khối lượng sản phẩm
export function ProductDetailHeader({
  name,
  ratingAvg,
  soldCount,
  weightKg,
}: ProductDetailHeaderProps) {
  return (
    <>
      <nav
        aria-label="Đường dẫn"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-primary">
          Trang chủ
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-primary">
          Sản phẩm
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-foreground">{name}</span>
      </nav>

      <div>
        <h1 className="text-2xl leading-snug font-bold tracking-tight text-foreground sm:text-3xl">
          {name}
        </h1>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <StarIcon className="size-4 fill-amber-400 text-amber-400" />
            {ratingAvg.toFixed(1)}
          </span>
          <span>Đã bán {soldCount.toLocaleString('vi-VN')}</span>
          <span>Khối lượng: {weightKg} kg/SP</span>
        </div>
      </div>
    </>
  )
}

