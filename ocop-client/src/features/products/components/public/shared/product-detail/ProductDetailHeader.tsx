import { StarIcon } from 'lucide-react'

interface ProductDetailHeaderProps {
  name: string
  ratingAvg: number
  soldCount: number
  weightKg: number
}

// Tiêu đề sản phẩm và dòng chỉ số gọn bên dưới
export function ProductDetailHeader({
  name,
  ratingAvg,
  soldCount,
  weightKg,
}: ProductDetailHeaderProps) {
  return (
    <div className="space-y-3 border-b border-border/70 pb-5">
      <h1 className="text-2xl leading-snug font-bold tracking-tight text-foreground sm:text-3xl">
        {name}
      </h1>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-medium text-foreground">
          <StarIcon className="size-4 fill-amber-400 text-amber-400" />
          {ratingAvg.toFixed(1)}
        </span>
        <span>-</span>
        <span>Đã bán {soldCount.toLocaleString('vi-VN')}</span>
        <span>-</span>
        <span>{weightKg} kg/SP</span>
      </div>
    </div>
  )
}
