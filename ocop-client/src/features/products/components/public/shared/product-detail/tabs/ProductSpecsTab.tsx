import type { ProductDetailSpec } from '../../../../../types/publicProduct.types'

interface ProductSpecsTabProps {
  specs: ProductDetailSpec[]
}

// Nội dung tab Thông số sản phẩm OCOP
export function ProductSpecsTab({ specs }: ProductSpecsTabProps) {
  const specRows = specs.map((spec) => (
    <div
      key={spec.label}
      className="grid grid-cols-[130px_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[180px_1fr] sm:gap-4"
    >
      <span className="font-medium text-muted-foreground">{spec.label}</span>
      <span className="text-foreground">{spec.value}</span>
    </div>
  ))

  return (
    <div className="max-w-2xl divide-y divide-border/60">{specRows}</div>
  )
}

