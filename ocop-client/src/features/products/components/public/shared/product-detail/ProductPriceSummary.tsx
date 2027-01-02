interface ProductPriceSummaryProps {
  unitPrice: number
}

// Hiển thị đơn giá sỉ hiện tại nổi bật
export function ProductPriceSummary({ unitPrice }: ProductPriceSummaryProps) {
  return (
    <p className="text-3xl font-bold tracking-tight text-primary tabular-nums">
      {unitPrice.toLocaleString('vi-VN')}đ
      <span className="ml-1.5 text-sm font-normal text-muted-foreground">
        / SP
      </span>
    </p>
  )
}
