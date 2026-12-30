import { PackageIcon } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'

import type { StorySelectableProduct } from '../../../types/story.types'
import { StoryProductSelectorCard } from './StoryProductSelectorCard'

interface StoryProductSelectorProps {
  products: StorySelectableProduct[]
  selectedIds: string[]
  isLoading: boolean
  onToggle: (productId: string) => void
}

// Danh sách chọn sản phẩm OCOP gắn kèm bài viết (map sang từng StoryProductSelectorCard)
export function StoryProductSelector({
  products,
  selectedIds,
  isLoading,
  onToggle,
}: StoryProductSelectorProps) {
  if (isLoading) {
    const skeletonItems = [0, 1, 2].map((index) => (
      <div key={index} className="flex items-center gap-2.5 p-2">
        <Skeleton className="size-11 rounded-lg" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    ))
    return <div className="space-y-1">{skeletonItems}</div>
  }

  if (products.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-muted/50 px-3.5 py-3 text-xs text-muted-foreground">
        <PackageIcon className="size-4 shrink-0" />
        <span>
          HTX chưa có sản phẩm đang mở bán và còn hạn OCOP để gắn vào câu chuyện.
        </span>
      </div>
    )
  }

  const productItems = products.map((product) => (
    <StoryProductSelectorCard
      key={product.id}
      id={product.id}
      name={product.name}
      thumbnailUrl={product.thumbnailUrl}
      ocopStar={product.ocopStar}
      minUnitPrice={product.minUnitPrice}
      isSelected={selectedIds.includes(product.id)}
      onToggle={onToggle}
    />
  ))

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{productItems}</div>
  )
}
